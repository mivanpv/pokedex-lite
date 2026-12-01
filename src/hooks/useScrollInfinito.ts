import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIJO = 'pokedex-lite:listado:';

interface EstadoGuardado {
  visibles: number;
  scrollY: number;
}

function leerGuardado(clave: string): EstadoGuardado | null {
  try {
    const crudo = sessionStorage.getItem(PREFIJO + clave);
    if (!crudo) return null;
    const valor = JSON.parse(crudo) as Partial<EstadoGuardado>;
    if (typeof valor.visibles !== 'number' || typeof valor.scrollY !== 'number') return null;
    return { visibles: valor.visibles, scrollY: valor.scrollY };
  } catch {
    return null;
  }
}

function guardar(clave: string, estado: EstadoGuardado): void {
  try {
    sessionStorage.setItem(PREFIJO + clave, JSON.stringify(estado));
  } catch {
    // sessionStorage bloqueado o lleno: se pierde solo la restauración del scroll
  }
}

interface Opciones {
  /** Cantidad total de elementos disponibles */
  total: number;
  /** Identifica la combinación de filtros; al cambiar, el listado vuelve al inicio */
  clave: string;
  /** false mientras los datos cargan: evita restaurar el scroll sobre una lista vacía */
  listo: boolean;
  lote?: number;
}

/**
 * Muestra `lote` elementos y agrega otro lote cuando el centinela entra en pantalla.
 * Guarda en sessionStorage cuántos había y la posición del scroll por cada `clave`,
 * para restaurarlos al volver del detalle.
 */
export function useScrollInfinito({ total, clave, listo, lote = 24 }: Opciones) {
  const [estado, setEstado] = useState(() => ({
    clave,
    visibles: leerGuardado(clave)?.visibles ?? lote,
  }));
  const [centinela, setCentinela] = useState<HTMLElement | null>(null);
  const restaurado = useRef<string | null>(null);

  // Cambio de filtros: reinicia (o recupera lo guardado para esa combinación).
  let visibles = estado.visibles;
  if (estado.clave !== clave) {
    visibles = leerGuardado(clave)?.visibles ?? lote;
    setEstado({ clave, visibles });
  }

  // Restaura el scroll una vez por clave, cuando ya hay contenido.
  useEffect(() => {
    if (!listo || restaurado.current === clave) return;
    restaurado.current = clave;
    const guardado = leerGuardado(clave);
    window.scrollTo(0, guardado?.scrollY ?? 0);
  }, [listo, clave]);

  // Guarda posición y cantidad mientras se navega.
  useEffect(() => {
    if (!listo) return;
    let pendiente = 0;
    const alHacerScroll = () => {
      if (pendiente) return;
      pendiente = requestAnimationFrame(() => {
        pendiente = 0;
        guardar(clave, { visibles, scrollY: window.scrollY });
      });
    };
    guardar(clave, { visibles, scrollY: window.scrollY });
    window.addEventListener('scroll', alHacerScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', alHacerScroll);
      if (pendiente) cancelAnimationFrame(pendiente);
    };
  }, [listo, clave, visibles]);

  // Observa el centinela; se recrea tras cada lote para volver a evaluar si sigue visible.
  useEffect(() => {
    if (!centinela || !listo || visibles >= total) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setEstado((previo) =>
            previo.clave === clave
              ? { clave, visibles: Math.min(previo.visibles + lote, total) }
              : previo,
          );
        }
      },
      { rootMargin: '600px 0px' },
    );
    observador.observe(centinela);
    return () => observador.disconnect();
  }, [centinela, listo, visibles, total, clave, lote]);

  const refCentinela = useCallback((el: HTMLElement | null) => setCentinela(el), []);

  return {
    visibles: Math.min(visibles, total),
    hayMas: visibles < total,
    refCentinela,
  };
}
