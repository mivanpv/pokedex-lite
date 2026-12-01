// Hooks del listado: índice, filtros en la URL y resultados filtrados.

import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { obtenerGeneracion, obtenerIndice, obtenerTipo } from '../api/pokeapi';
import type { FiltrosListado, PokemonResumen } from '../types/pokemon';
import { filtrarIndice } from '../utils/filtros';
import { idsDeGeneracion, idsDeTipo, mapearIndice } from '../utils/mapeos';
import { GENERACIONES, esTipoId } from '../utils/traducciones';
import { useRecurso } from './useRecurso';

/** Índice de 1–1025 (una sola petición, luego en caché). */
export function useIndice() {
  return useRecurso((signal) => obtenerIndice(signal).then(mapearIndice), []);
}

/** Filtros leídos de la URL (#/?q=&tipo=&gen=). Los valores inválidos se ignoran. */
export function useFiltros() {
  const [params, setParams] = useSearchParams();

  const filtros = useMemo<FiltrosListado>(() => {
    const tipo = params.get('tipo');
    const gen = Number(params.get('gen'));
    return {
      q: params.get('q') ?? '',
      tipo: tipo && esTipoId(tipo) ? tipo : null,
      gen: GENERACIONES.some((g) => g.numero === gen) ? gen : null,
    };
  }, [params]);

  /** Cambia uno o varios filtros; null o '' los quita de la URL. Reemplaza la entrada del historial. */
  const actualizar = useCallback(
    (cambios: Partial<FiltrosListado>) => {
      setParams(
        (previos) => {
          const nuevos = new URLSearchParams(previos);
          for (const [clave, valor] of Object.entries(cambios)) {
            if (valor === null || valor === '') nuevos.delete(clave);
            else nuevos.set(clave, String(valor));
          }
          return nuevos;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  return { filtros, actualizar };
}

export interface ResultadoFiltrado {
  resultados: PokemonResumen[];
  cargando: boolean;
  error: Error | null;
  recargar: () => void;
}

/** Aplica búsqueda, tipo y generación al índice. Tipo y generación piden su lista a la API. */
export function usePokemonFiltrados(
  indice: readonly PokemonResumen[] | null,
  filtros: FiltrosListado,
): ResultadoFiltrado {
  const { tipo, gen, q } = filtros;

  const porTipo = useRecurso(
    tipo ? (signal) => obtenerTipo(tipo, signal).then(idsDeTipo) : null,
    [tipo],
  );
  const porGen = useRecurso(
    gen ? (signal) => obtenerGeneracion(gen, signal).then(idsDeGeneracion) : null,
    [gen],
  );

  const cargando = porTipo.cargando || porGen.cargando;

  const resultados = useMemo(() => {
    if (!indice || cargando) return [];
    return filtrarIndice(indice, q, porTipo.datos, porGen.datos);
  }, [indice, q, porTipo.datos, porGen.datos, cargando]);

  const { recargar: recargarTipo, error: errorTipo } = porTipo;
  const { recargar: recargarGen, error: errorGen } = porGen;
  const recargar = useCallback(() => {
    if (errorTipo) recargarTipo();
    if (errorGen) recargarGen();
  }, [errorTipo, errorGen, recargarTipo, recargarGen]);

  return { resultados, cargando, error: errorTipo ?? errorGen, recargar };
}
