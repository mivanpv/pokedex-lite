// Etiquetas en español para los identificadores de PokéAPI.

import type {
  ClaseMovimiento,
  EstadisticaId,
  MetodoAprendizaje,
  TipoId,
} from '../types/pokemon';

/** Orden oficial de los 18 tipos. */
export const TIPOS: readonly TipoId[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

export const NOMBRE_TIPO: Record<TipoId, string> = {
  normal: 'Normal',
  fire: 'Fuego',
  water: 'Agua',
  electric: 'Eléctrico',
  grass: 'Planta',
  ice: 'Hielo',
  fighting: 'Lucha',
  poison: 'Veneno',
  ground: 'Tierra',
  flying: 'Volador',
  psychic: 'Psíquico',
  bug: 'Bicho',
  rock: 'Roca',
  ghost: 'Fantasma',
  dragon: 'Dragón',
  dark: 'Siniestro',
  steel: 'Acero',
  fairy: 'Hada',
};

/** Descarta tipos que no son de los 18 jugables (p. ej. "stellar", "shadow", "unknown"). */
export function esTipoId(valor: string): valor is TipoId {
  return (TIPOS as readonly string[]).includes(valor);
}

export const ESTADISTICAS: readonly EstadisticaId[] = [
  'hp',
  'attack',
  'defense',
  'special-attack',
  'special-defense',
  'speed',
];

export const NOMBRE_ESTADISTICA: Record<EstadisticaId, string> = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'Ataque Esp.',
  'special-defense': 'Defensa Esp.',
  speed: 'Velocidad',
};

export function esEstadisticaId(valor: string): valor is EstadisticaId {
  return (ESTADISTICAS as readonly string[]).includes(valor);
}

export const METODOS: readonly MetodoAprendizaje[] = ['level-up', 'machine', 'egg', 'tutor'];

export const NOMBRE_METODO: Record<MetodoAprendizaje, string> = {
  'level-up': 'Por nivel',
  machine: 'MT/MO',
  egg: 'Huevo',
  tutor: 'Tutor',
};

export function esMetodoAprendizaje(valor: string): valor is MetodoAprendizaje {
  return (METODOS as readonly string[]).includes(valor);
}

export const NOMBRE_CLASE: Record<ClaseMovimiento, string> = {
  physical: 'Físico',
  special: 'Especial',
  status: 'Estado',
};

export function esClaseMovimiento(valor: string): valor is ClaseMovimiento {
  return valor === 'physical' || valor === 'special' || valor === 'status';
}

/** Nombre en español de los grupos de versión (juegos). Los no listados usan el slug formateado. */
export const NOMBRE_GRUPO_VERSION: Record<string, string> = {
  'red-blue': 'Rojo y Azul',
  yellow: 'Amarillo',
  'gold-silver': 'Oro y Plata',
  crystal: 'Cristal',
  'ruby-sapphire': 'Rubí y Zafiro',
  emerald: 'Esmeralda',
  'firered-leafgreen': 'Rojo Fuego y Verde Hoja',
  'diamond-pearl': 'Diamante y Perla',
  platinum: 'Platino',
  'heartgold-soulsilver': 'Oro HeartGold y Plata SoulSilver',
  'black-white': 'Negro y Blanco',
  'black-2-white-2': 'Negro 2 y Blanco 2',
  'x-y': 'X e Y',
  'omega-ruby-alpha-sapphire': 'Rubí Omega y Zafiro Alfa',
  'sun-moon': 'Sol y Luna',
  'ultra-sun-ultra-moon': 'Ultrasol y Ultraluna',
  'lets-go-pikachu-lets-go-eevee': "Let's Go, Pikachu! y Let's Go, Eevee!",
  'sword-shield': 'Espada y Escudo',
  'the-isle-of-armor': 'La isla de la armadura',
  'the-crown-tundra': 'Las nieves de la corona',
  'brilliant-diamond-shining-pearl': 'Diamante Brillante y Perla Reluciente',
  'legends-arceus': 'Leyendas Pokémon: Arceus',
  'scarlet-violet': 'Escarlata y Púrpura',
  'the-teal-mask': 'La máscara turquesa',
  'the-indigo-disk': 'El disco índigo',
  'legends-za': 'Leyendas Pokémon: Z-A',
  champions: 'Pokémon Champions',
};

/** Generaciones 1–9 con su etiqueta. */
export const GENERACIONES: readonly { numero: number; nombre: string }[] = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
].map((romano, i) => ({ numero: i + 1, nombre: `Generación ${romano}` }));
