// Conversión de respuestas de PokéAPI a los modelos de la app.

import type {
  ApiChainLink,
  ApiEvolutionDetail,
  ApiGeneration,
  ApiListResponse,
  ApiMove,
  ApiPokemon,
  ApiPokemonMove,
  ApiPokemonSpecies,
  ApiType,
} from '../types/pokeapi';
import type {
  EspecieInfo,
  MovimientoAprendido,
  MovimientoDetalle,
  NodoEvolutivo,
  PokemonDetalle,
  PokemonResumen,
  TipoId,
} from '../types/pokemon';
import { decimetrosAMetros, formatearSlug, hectogramosAKilos } from './formato';
import { enRango, idDesdeUrl, urlIlustracion } from './ids';
import { elegirTraduccion, limpiarTexto } from './texto';
import {
  NOMBRE_ESTADISTICA,
  NOMBRE_TIPO,
  esClaseMovimiento,
  esEstadisticaId,
  esMetodoAprendizaje,
  esTipoId,
} from './traducciones';

// ---------- Índice y filtros ----------

/** Índice de /pokemon-species, ordenado por id y limitado a 1–1025. */
export function mapearIndice(respuesta: ApiListResponse): PokemonResumen[] {
  const resultado: PokemonResumen[] = [];
  for (const { name, url } of respuesta.results) {
    const id = idDesdeUrl(url);
    if (enRango(id)) {
      resultado.push({ id, slug: name, nombre: formatearSlug(name), imagen: urlIlustracion(id) });
    }
  }
  return resultado.sort((a, b) => a.id - b.id);
}

/** Ids de especie 1–1025 de un tipo. /type devuelve Pokémon (incluye formas 10001+), se descartan. */
export function idsDeTipo(tipo: ApiType): Set<number> {
  const ids = new Set<number>();
  for (const { pokemon } of tipo.pokemon) {
    const id = idDesdeUrl(pokemon.url);
    if (enRango(id)) ids.add(id);
  }
  return ids;
}

/** Ids de especie 1–1025 de una generación. */
export function idsDeGeneracion(generacion: ApiGeneration): Set<number> {
  const ids = new Set<number>();
  for (const especie of generacion.pokemon_species) {
    const id = idDesdeUrl(especie.url);
    if (enRango(id)) ids.add(id);
  }
  return ids;
}

// ---------- Detalle ----------

export function mapearPokemon(p: ApiPokemon): PokemonDetalle {
  const tipos: TipoId[] = [...p.types]
    .sort((a, b) => a.slot - b.slot)
    .map((t) => t.type.name)
    .filter(esTipoId);

  return {
    id: p.id,
    slug: p.name,
    nombre: formatearSlug(p.name),
    imagen: p.sprites.other?.['official-artwork']?.front_default ?? p.sprites.front_default,
    alturaM: decimetrosAMetros(p.height),
    pesoKg: hectogramosAKilos(p.weight),
    tipos,
    habilidades: [...p.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map((a) => ({ slug: a.ability.name, nombre: formatearSlug(a.ability.name), oculta: a.is_hidden })),
    estadisticas: p.stats
      .filter((s) => esEstadisticaId(s.stat.name))
      .map((s) => {
        const id = s.stat.name as keyof typeof NOMBRE_ESTADISTICA;
        return { id, nombre: NOMBRE_ESTADISTICA[id], valor: s.base_stat };
      }),
    especieId: idDesdeUrl(p.species.url) ?? p.id,
  };
}

export function mapearEspecie(e: ApiPokemonSpecies): EspecieInfo {
  const nombre = elegirTraduccion(e.names)?.name ?? formatearSlug(e.name);
  const categoria = elegirTraduccion(e.genera)?.genus ?? null;
  const descripcion = elegirTraduccion(e.flavor_text_entries)?.flavor_text ?? null;

  return {
    id: e.id,
    nombre,
    categoria,
    descripcion: descripcion ? limpiarTexto(descripcion) : null,
    generacion: idDesdeUrl(e.generation.url) ?? 0,
    legendario: e.is_legendary,
    mitico: e.is_mythical,
    cadenaEvolutivaUrl: e.evolution_chain?.url ?? null,
  };
}

// ---------- Cadena evolutiva ----------

const MOMENTO_DIA: Record<string, string> = { day: 'de día', night: 'de noche', dusk: 'al atardecer' };

/** Texto en español de cómo se evoluciona. Los objetos y movimientos quedan con su nombre en inglés. */
export function describirCondicion(d: ApiEvolutionDetail): string {
  const extras: string[] = [];
  if (d.min_happiness != null) extras.push('amistad alta');
  if (d.min_affection != null) extras.push('afecto alto');
  if (d.time_of_day && MOMENTO_DIA[d.time_of_day]) extras.push(MOMENTO_DIA[d.time_of_day]!);
  if (d.held_item) extras.push(`con ${formatearSlug(d.held_item.name)} equipado`);
  if (d.known_move) extras.push(`conociendo ${formatearSlug(d.known_move.name)}`);
  if (d.known_move_type && esTipoId(d.known_move_type.name)) {
    extras.push(`conociendo un movimiento tipo ${NOMBRE_TIPO[d.known_move_type.name]}`);
  }
  if (d.location) extras.push(`en ${formatearSlug(d.location.name)}`);

  let base: string;
  switch (d.trigger.name) {
    case 'level-up':
      base = d.min_level != null ? `Nivel ${d.min_level}` : 'Subir de nivel';
      break;
    case 'trade':
      base = 'Intercambio';
      break;
    case 'use-item':
      base = d.item ? `Usar ${formatearSlug(d.item.name)}` : 'Usar objeto';
      break;
    default:
      base = formatearSlug(d.trigger.name);
  }
  return extras.length ? `${base}, ${extras.join(', ')}` : base;
}

/** Árbol recursivo; soporta ramas (Eevee) y marca especies fuera de 1–1025. */
export function mapearCadena(eslabon: ApiChainLink): NodoEvolutivo {
  const especieId = idDesdeUrl(eslabon.species.url) ?? 0;
  const detalle = eslabon.evolution_details[0];
  return {
    especieId,
    slug: eslabon.species.name,
    nombre: formatearSlug(eslabon.species.name),
    enRango: enRango(especieId),
    condicion: detalle ? describirCondicion(detalle) : null,
    evolucionaA: eslabon.evolves_to.map(mapearCadena),
  };
}

// ---------- Movimientos ----------

/** Mínimo de movimientos para considerar un grupo de versión (evita expansiones con pocos). */
export const MIN_MOVIMIENTOS_GRUPO = 10;

/**
 * Grupos que PokéAPI agregó tarde con ids altos aunque son juegos antiguos (Japón, 1996).
 * Sin excluirlos, un Pokémon de 1.ª generación ausente en los juegos nuevos mostraría esos movimientos.
 */
const GRUPOS_EXCLUIDOS = new Set(['red-green-japan', 'blue-japan']);

/**
 * Elige el grupo de versión más reciente (id más alto, sin GRUPOS_EXCLUIDOS) con al menos
 * MIN_MOVIMIENTOS_GRUPO movimientos; si ninguno llega, el más reciente con alguno.
 * null si no hay movimientos.
 */
export function elegirGrupoVersion(movimientos: readonly ApiPokemonMove[]): string | null {
  const conteo = new Map<string, { id: number; total: number }>();
  for (const m of movimientos) {
    const vistos = new Set<string>();
    for (const d of m.version_group_details) {
      const nombre = d.version_group.name;
      if (vistos.has(nombre) || GRUPOS_EXCLUIDOS.has(nombre)) continue;
      vistos.add(nombre);
      const actual = conteo.get(nombre) ?? { id: idDesdeUrl(d.version_group.url) ?? 0, total: 0 };
      actual.total++;
      conteo.set(nombre, actual);
    }
  }
  const grupos = [...conteo.entries()].sort((a, b) => b[1].id - a[1].id);
  const suficiente = grupos.find(([, g]) => g.total >= MIN_MOVIMIENTOS_GRUPO);
  return (suficiente ?? grupos[0])?.[0] ?? null;
}

/**
 * Movimientos que aprende en un grupo de versión, uno por (movimiento, método).
 * Por nivel se ordenan por nivel; los demás, por nombre.
 */
export function mapearMovimientos(
  movimientos: readonly ApiPokemonMove[],
  grupoVersion: string,
): MovimientoAprendido[] {
  const porClave = new Map<string, MovimientoAprendido>();

  for (const m of movimientos) {
    const id = idDesdeUrl(m.move.url);
    if (id == null) continue;
    for (const d of m.version_group_details) {
      const metodo = d.move_learn_method.name;
      if (d.version_group.name !== grupoVersion || !esMetodoAprendizaje(metodo)) continue;
      const clave = `${id}:${metodo}`;
      const nivel = metodo === 'level-up' ? d.level_learned_at : null;
      const previo = porClave.get(clave);
      if (previo && (previo.nivel ?? 0) <= (nivel ?? 0)) continue; // se queda el nivel más bajo
      porClave.set(clave, { id, slug: m.move.name, nombre: formatearSlug(m.move.name), metodo, nivel });
    }
  }

  return [...porClave.values()].sort((a, b) => {
    if (a.metodo === 'level-up' && b.metodo === 'level-up') {
      return (a.nivel ?? 0) - (b.nivel ?? 0) || a.nombre.localeCompare(b.nombre, 'es');
    }
    return a.nombre.localeCompare(b.nombre, 'es');
  });
}

export function mapearMovimiento(m: ApiMove): MovimientoDetalle | null {
  if (!esTipoId(m.type.name)) return null;
  const clase = m.damage_class?.name;
  return {
    id: m.id,
    nombre: elegirTraduccion(m.names)?.name ?? formatearSlug(m.name),
    tipo: m.type.name,
    clase: clase && esClaseMovimiento(clase) ? clase : null,
    poder: m.power,
    precision: m.accuracy,
    pp: m.pp,
  };
}
