// Ids de especie, rango 1–1025 y URLs de imagen.

export const MIN_POKEMON = 1;
export const MAX_POKEMON = 1025;

const SPRITES_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

/** Extrae el id numérico del final de una URL de PokéAPI (".../pokemon-species/25/" → 25). */
export function idDesdeUrl(url: string): number | null {
  const coincidencia = /\/(\d+)\/?$/.exec(url);
  return coincidencia ? Number(coincidencia[1]) : null;
}

export function enRango(id: number | null | undefined): id is number {
  return typeof id === 'number' && Number.isInteger(id) && id >= MIN_POKEMON && id <= MAX_POKEMON;
}

/** Convierte el parámetro de la ruta (#/pokemon/:id) en un id válido, o null. */
export function parsearIdRuta(valor: string | undefined): number | null {
  if (!valor || !/^\d+$/.test(valor)) return null;
  const id = Number(valor);
  return enRango(id) ? id : null;
}

/** Ilustración oficial por id, sin pedir /pokemon. */
export function urlIlustracion(id: number): string {
  return `${SPRITES_BASE}/other/official-artwork/${id}.png`;
}
