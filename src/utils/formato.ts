// Formato de números, medidas y nombres para mostrar.

const LOCALE = 'es-MX';

export function formatearNumero(valor: number, decimales = 1): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimales,
  }).format(valor);
}

/** PokéAPI da la altura en decímetros. */
export function decimetrosAMetros(dm: number): number {
  return dm / 10;
}

/** PokéAPI da el peso en hectogramos. */
export function hectogramosAKilos(hg: number): number {
  return hg / 10;
}

export function formatearAltura(metros: number): string {
  return `${formatearNumero(metros)} m`;
}

export function formatearPeso(kilos: number): string {
  return `${formatearNumero(kilos)} kg`;
}

/** Número de Pokédex con ceros a la izquierda: 25 → "#0025". */
export function numeroPokedex(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}

/** Nombres cuyo slug no se puede convertir con la regla general. */
const NOMBRES_ESPECIALES: Record<string, string> = {
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'mr-mime': 'Mr. Mime',
  'mime-jr': 'Mime Jr.',
  'mr-rime': 'Mr. Rime',
  farfetchd: 'Farfetch’d',
  sirfetchd: 'Sirfetch’d',
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'type-null': 'Type: Null',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  flabebe: 'Flabébé',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
};

/** "thunder-punch" → "Thunder Punch"; aplica excepciones de nombres de Pokémon. */
export function formatearSlug(slug: string): string {
  const especial = NOMBRES_ESPECIALES[slug];
  if (especial) return especial;
  return slug
    .split('-')
    .filter(Boolean)
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ');
}
