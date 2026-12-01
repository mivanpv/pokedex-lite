// Modelos de la app: lo que reciben las pantallas, ya convertido y en español.
// Los identificadores de datos (tipos, estadísticas, métodos) conservan el slug de PokéAPI
// para poder cruzarlos con la API; la etiqueta en español sale de utils/traducciones.

export type TipoId =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type EstadisticaId =
  | 'hp'
  | 'attack'
  | 'defense'
  | 'special-attack'
  | 'special-defense'
  | 'speed';

export type MetodoAprendizaje = 'level-up' | 'machine' | 'egg' | 'tutor';

export type ClaseMovimiento = 'physical' | 'special' | 'status';

export type Multiplicador = 0 | 0.25 | 0.5 | 1 | 2 | 4;

/** Entrada del índice completo (1–1025) usado por el listado y la búsqueda. */
export interface PokemonResumen {
  id: number;
  /** Slug de PokéAPI, p. ej. "mr-mime" */
  slug: string;
  /** Nombre para mostrar, p. ej. "Mr. Mime" */
  nombre: string;
  imagen: string;
}

export interface Habilidad {
  slug: string;
  nombre: string;
  oculta: boolean;
}

export interface Estadistica {
  id: EstadisticaId;
  nombre: string;
  valor: number;
}

export interface PokemonDetalle {
  id: number;
  slug: string;
  nombre: string;
  /** Ilustración oficial o, si falta, el sprite */
  imagen: string | null;
  alturaM: number;
  pesoKg: number;
  tipos: TipoId[];
  habilidades: Habilidad[];
  estadisticas: Estadistica[];
  especieId: number;
}

export interface EspecieInfo {
  id: number;
  nombre: string;
  /** Categoría, p. ej. "Pokémon Ratón" */
  categoria: string | null;
  descripcion: string | null;
  generacion: number;
  legendario: boolean;
  mitico: boolean;
  cadenaEvolutivaUrl: string | null;
}

export interface NodoEvolutivo {
  especieId: number;
  slug: string;
  nombre: string;
  /** false si la especie queda fuera de 1–1025 (se muestra sin enlace) */
  enRango: boolean;
  /** Cómo se llega a esta etapa, p. ej. "Nivel 16" o "Piedra Trueno"; null en la etapa base */
  condicion: string | null;
  evolucionaA: NodoEvolutivo[];
}

export interface EfectoTipo {
  tipo: TipoId;
  multiplicador: Multiplicador;
}

/** Resumen defensivo de una combinación de tipos */
export interface ResumenDefensivo {
  debilidades: EfectoTipo[];
  resistencias: EfectoTipo[];
  inmunidades: EfectoTipo[];
}

/** Movimiento tal como lo aprende un Pokémon (sale de /pokemon, sin peticiones extra) */
export interface MovimientoAprendido {
  id: number;
  slug: string;
  /** Nombre en inglés formateado; se reemplaza por el español al cargar el detalle */
  nombre: string;
  metodo: MetodoAprendizaje;
  /** Solo para "level-up"; 0 significa "al evolucionar o desde el inicio" */
  nivel: number | null;
}

/** Datos de /move/{id}, cargados bajo demanda */
export interface MovimientoDetalle {
  id: number;
  nombre: string;
  tipo: TipoId;
  clase: ClaseMovimiento | null;
  poder: number | null;
  precision: number | null;
  pp: number | null;
}

/** Filtros del listado; viven en la URL (#/?q=&tipo=&gen=) */
export interface FiltrosListado {
  q: string;
  tipo: TipoId | null;
  gen: number | null;
}
