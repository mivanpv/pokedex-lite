// Limpieza de textos de PokéAPI y selección de traducciones.

import type { NamedAPIResource } from '../types/pokeapi';

/**
 * Las descripciones de los juegos traen saltos de línea, avance de página (\f) y guiones
 * suaves de corte de línea. Se unen en un solo párrafo.
 */
export function limpiarTexto(texto: string): string {
  return texto
    .replace(/­\s*/g, '') // guion suave al final de línea: une la palabra
    .replace(/-\s*[\f\n\r]+\s*/g, '-') // palabra con guion partida en dos líneas
    .replace(/[\s\f]+/g, ' ')
    .trim();
}

/** Para comparar búsquedas: minúsculas, sin acentos ni signos ("Mr. Mime" → "mrmime"). */
export function normalizarBusqueda(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Devuelve la última entrada en español; si no hay, la última en inglés; si no, null.
 * "Última" porque PokéAPI ordena las entradas por juego, del más antiguo al más reciente.
 */
export function elegirTraduccion<T extends { language: NamedAPIResource }>(
  entradas: readonly T[],
): T | null {
  const ultimaEn = (idioma: string) => {
    for (let i = entradas.length - 1; i >= 0; i--) {
      const entrada = entradas[i];
      if (entrada && entrada.language.name === idioma) return entrada;
    }
    return null;
  };
  return ultimaEn('es') ?? ultimaEn('en');
}
