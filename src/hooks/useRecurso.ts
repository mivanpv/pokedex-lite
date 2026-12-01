import { useCallback, useEffect, useState, type DependencyList } from 'react';
import { esAborto } from '../api/pokeapi';

export interface EstadoRecurso<T> {
  datos: T | null;
  cargando: boolean;
  error: Error | null;
}

export interface Recurso<T> extends EstadoRecurso<T> {
  /** Vuelve a pedir el recurso (botón "Reintentar"). Los errores no se guardan en caché. */
  recargar: () => void;
}

/**
 * Ejecuta `cargar` al montar y cada vez que cambian `deps`; cancela la petición anterior
 * al cambiar o desmontar. Si `cargar` es null no hace nada (recurso desactivado).
 */
export function useRecurso<T>(
  cargar: ((signal: AbortSignal) => Promise<T>) | null,
  deps: DependencyList,
): Recurso<T> {
  const [estado, setEstado] = useState<EstadoRecurso<T>>({
    datos: null,
    cargando: cargar != null,
    error: null,
  });
  const [intento, setIntento] = useState(0);
  const recargar = useCallback(() => setIntento((i) => i + 1), []);

  useEffect(() => {
    if (!cargar) {
      setEstado({ datos: null, cargando: false, error: null });
      return;
    }
    const control = new AbortController();
    setEstado({ datos: null, cargando: true, error: null });

    cargar(control.signal).then(
      (datos) => {
        if (!control.signal.aborted) setEstado({ datos, cargando: false, error: null });
      },
      (error: unknown) => {
        if (control.signal.aborted || esAborto(error)) return;
        setEstado({
          datos: null,
          cargando: false,
          error: error instanceof Error ? error : new Error(String(error)),
        });
      },
    );
    return () => control.abort();
    // `cargar` cambia en cada render; las dependencias reales las declara quien llama.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, intento]);

  return { ...estado, recargar };
}
