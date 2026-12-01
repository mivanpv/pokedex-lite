// Filtrado del índice por búsqueda, tipo y generación (en el cliente).

import type { PokemonResumen } from '../types/pokemon';
import { normalizarBusqueda } from './texto';

/**
 * - Búsqueda solo con dígitos: número exacto ("25", "025" → Pikachu).
 * - Búsqueda con texto: el nombre contiene el texto, sin acentos ni signos ("chu", "mr mime").
 * - idsTipo / idsGeneracion: null significa "sin ese filtro".
 */
export function filtrarIndice(
  indice: readonly PokemonResumen[],
  busqueda: string,
  idsTipo: ReadonlySet<number> | null,
  idsGeneracion: ReadonlySet<number> | null,
): PokemonResumen[] {
  const q = busqueda.trim();
  const numero = /^\d+$/.test(q) ? Number(q) : null;
  const texto = numero == null ? normalizarBusqueda(q) : '';

  return indice.filter((p) => {
    if (idsTipo && !idsTipo.has(p.id)) return false;
    if (idsGeneracion && !idsGeneracion.has(p.id)) return false;
    if (numero != null) return p.id === numero;
    if (texto) {
      return normalizarBusqueda(p.nombre).includes(texto) || normalizarBusqueda(p.slug).includes(texto);
    }
    return true;
  });
}
