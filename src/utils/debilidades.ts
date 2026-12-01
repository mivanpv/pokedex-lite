// Efectividad de los tipos atacantes contra una combinación de 1 o 2 tipos defensores.

import type { ApiDamageRelations } from '../types/pokeapi';
import type { EfectoTipo, Multiplicador, ResumenDefensivo, TipoId } from '../types/pokemon';
import { TIPOS, esTipoId } from './traducciones';

export type TablaEfectividad = Record<TipoId, Multiplicador>;

/**
 * Multiplica las relaciones defensivas de cada tipo del Pokémon.
 * Ej.: Planta/Veneno recibe x2 de Fuego (2 × 1), x0.25 de Planta (0.5 × 0.5), etc.
 */
export function calcularEfectividad(relaciones: readonly ApiDamageRelations[]): TablaEfectividad {
  const tabla = Object.fromEntries(TIPOS.map((t) => [t, 1])) as Record<TipoId, number>;

  const aplicar = (lista: { name: string }[], factor: number) => {
    for (const { name } of lista) {
      if (esTipoId(name)) tabla[name] *= factor;
    }
  };

  for (const r of relaciones) {
    aplicar(r.double_damage_from, 2);
    aplicar(r.half_damage_from, 0.5);
    aplicar(r.no_damage_from, 0);
  }
  return tabla as TablaEfectividad;
}

/** Agrupa la tabla en debilidades (>1), resistencias (entre 0 y 1) e inmunidades (0). */
export function resumirDefensa(tabla: TablaEfectividad): ResumenDefensivo {
  const efectos: EfectoTipo[] = TIPOS.map((tipo) => ({ tipo, multiplicador: tabla[tipo] }));
  const porMultiplicador = (orden: 1 | -1) => (a: EfectoTipo, b: EfectoTipo) =>
    orden * (a.multiplicador - b.multiplicador);

  return {
    debilidades: efectos.filter((e) => e.multiplicador > 1).sort(porMultiplicador(-1)),
    resistencias: efectos
      .filter((e) => e.multiplicador > 0 && e.multiplicador < 1)
      .sort(porMultiplicador(1)),
    inmunidades: efectos.filter((e) => e.multiplicador === 0),
  };
}
