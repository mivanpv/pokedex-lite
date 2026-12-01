// Respuestas de PokéAPI (https://pokeapi.co/docs/v2).
// Solo se declaran los campos que usa la app; los nombres siguen el JSON original (inglés, snake_case).

export interface NamedAPIResource {
  name: string;
  url: string;
}

/** Listados paginados, p. ej. /pokemon?limit=1025 */
export interface ApiListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedAPIResource[];
}

/** Nombre traducido (names[] en species, type, move, generation). */
export interface ApiName {
  name: string;
  language: NamedAPIResource;
}

// ---------- /pokemon/{id} ----------

export interface ApiPokemon {
  id: number;
  name: string;
  /** Decímetros */
  height: number;
  /** Hectogramos */
  weight: number;
  species: NamedAPIResource;
  types: ApiPokemonType[];
  abilities: ApiPokemonAbility[];
  stats: ApiPokemonStat[];
  sprites: ApiPokemonSprites;
  moves: ApiPokemonMove[];
}

export interface ApiPokemonType {
  slot: number;
  type: NamedAPIResource;
}

export interface ApiPokemonAbility {
  slot: number;
  is_hidden: boolean;
  ability: NamedAPIResource;
}

export interface ApiPokemonStat {
  base_stat: number;
  stat: NamedAPIResource;
}

export interface ApiPokemonSprites {
  front_default: string | null;
  other?: {
    'official-artwork'?: {
      front_default: string | null;
    };
  };
}

export interface ApiPokemonMove {
  move: NamedAPIResource;
  version_group_details: ApiMoveVersionDetail[];
}

export interface ApiMoveVersionDetail {
  level_learned_at: number;
  move_learn_method: NamedAPIResource;
  version_group: NamedAPIResource;
}

// ---------- /pokemon-species/{id} ----------

export interface ApiPokemonSpecies {
  id: number;
  name: string;
  names: ApiName[];
  genera: ApiGenus[];
  flavor_text_entries: ApiFlavorText[];
  evolution_chain: { url: string } | null;
  generation: NamedAPIResource;
  is_legendary: boolean;
  is_mythical: boolean;
}

export interface ApiGenus {
  genus: string;
  language: NamedAPIResource;
}

export interface ApiFlavorText {
  flavor_text: string;
  language: NamedAPIResource;
  version: NamedAPIResource;
}

// ---------- /evolution-chain/{id} ----------

export interface ApiEvolutionChain {
  id: number;
  chain: ApiChainLink;
}

export interface ApiChainLink {
  species: NamedAPIResource;
  evolution_details: ApiEvolutionDetail[];
  evolves_to: ApiChainLink[];
}

export interface ApiEvolutionDetail {
  trigger: NamedAPIResource;
  min_level: number | null;
  item: NamedAPIResource | null;
  held_item: NamedAPIResource | null;
  known_move: NamedAPIResource | null;
  known_move_type: NamedAPIResource | null;
  location: NamedAPIResource | null;
  min_happiness: number | null;
  min_affection: number | null;
  time_of_day: string;
}

// ---------- /type/{name} ----------

export interface ApiType {
  id: number;
  name: string;
  damage_relations: ApiDamageRelations;
  pokemon: { slot: number; pokemon: NamedAPIResource }[];
}

/** Solo las relaciones defensivas: cuánto daño recibe un Pokémon de este tipo. */
export interface ApiDamageRelations {
  double_damage_from: NamedAPIResource[];
  half_damage_from: NamedAPIResource[];
  no_damage_from: NamedAPIResource[];
}

// ---------- /generation/{id} ----------

export interface ApiGeneration {
  id: number;
  name: string;
  pokemon_species: NamedAPIResource[];
}

// ---------- /move/{id} ----------

export interface ApiMove {
  id: number;
  name: string;
  names: ApiName[];
  type: NamedAPIResource;
  damage_class: NamedAPIResource | null;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
}
