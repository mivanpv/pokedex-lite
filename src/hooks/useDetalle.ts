// Hooks de la página de detalle.

import { useEffect, useMemo, useState } from 'react';
import {
  obtenerCadenaEvolutiva,
  obtenerEspecie,
  obtenerMovimiento,
  obtenerPokemon,
  obtenerTipo,
} from '../api/pokeapi';
import type { ApiPokemonMove } from '../types/pokeapi';
import type { MovimientoDetalle, TipoId } from '../types/pokemon';
import { calcularEfectividad, resumirDefensa } from '../utils/debilidades';
import {
  elegirGrupoVersion,
  mapearCadena,
  mapearEspecie,
  mapearMovimiento,
  mapearMovimientos,
  mapearPokemon,
} from '../utils/mapeos';
import { useRecurso } from './useRecurso';

/** Datos de /pokemon/{id}: el detalle convertido y los movimientos crudos (para useMovimientos). */
export function usePokemon(id: number | null) {
  return useRecurso(
    id == null
      ? null
      : (signal) =>
          obtenerPokemon(id, signal).then((p) => ({ detalle: mapearPokemon(p), movimientosApi: p.moves })),
    [id],
  );
}

export function useEspecie(id: number | null) {
  return useRecurso(
    id == null ? null : (signal) => obtenerEspecie(id, signal).then(mapearEspecie),
    [id],
  );
}

export function useCadenaEvolutiva(url: string | null) {
  return useRecurso(
    url == null ? null : (signal) => obtenerCadenaEvolutiva(url, signal).then((c) => mapearCadena(c.chain)),
    [url],
  );
}

/** Debilidades, resistencias e inmunidades a partir de /type de cada tipo del Pokémon. */
export function useDebilidades(tipos: readonly TipoId[] | null) {
  const clave = tipos?.join(',') ?? '';
  return useRecurso(
    tipos && tipos.length
      ? (signal) =>
          Promise.all(tipos.map((t) => obtenerTipo(t, signal))).then((respuestas) =>
            resumirDefensa(calcularEfectividad(respuestas.map((r) => r.damage_relations))),
          )
      : null,
    [clave],
  );
}

/** Movimientos del juego más reciente (sin peticiones: salen de /pokemon). */
export function useMovimientos(movimientosApi: readonly ApiPokemonMove[] | null) {
  return useMemo(() => {
    if (!movimientosApi) return { grupoVersion: null, movimientos: [] };
    const grupoVersion = elegirGrupoVersion(movimientosApi);
    return {
      grupoVersion,
      movimientos: grupoVersion ? mapearMovimientos(movimientosApi, grupoVersion) : [],
    };
  }, [movimientosApi]);
}

/**
 * Pide /move/{id} de los movimientos indicados (los de la pestaña abierta) y va
 * devolviendo los detalles conforme llegan. Los que fallan se quedan con el nombre en inglés.
 */
export function useDetallesMovimientos(ids: readonly number[]) {
  const [detalles, setDetalles] = useState<ReadonlyMap<number, MovimientoDetalle>>(new Map());
  const clave = ids.join(',');

  useEffect(() => {
    if (!ids.length) return;
    const control = new AbortController();
    for (const id of ids) {
      obtenerMovimiento(id, control.signal)
        .then((m) => {
          const detalle = mapearMovimiento(m);
          if (!detalle || control.signal.aborted) return;
          setDetalles((previos) => new Map(previos).set(id, detalle));
        })
        .catch(() => {
          // cancelación o fallo: la fila conserva el nombre en inglés
        });
    }
    return () => control.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  return detalles;
}
