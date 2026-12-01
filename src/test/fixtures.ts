// Respuestas falsas de PokéAPI para las pruebas (sin red).

import { vi } from 'vitest';
import { API_BASE } from '../api/pokeapi';
import type {
  ApiChainLink,
  ApiDamageRelations,
  ApiEvolutionChain,
  ApiPokemon,
  ApiPokemonSpecies,
} from '../types/pokeapi';

export const recurso = (name: string, ruta: string, id?: number) => ({
  name,
  url: `${API_BASE}/${ruta}/${id ?? name}/`,
});

const es = { name: 'es', url: `${API_BASE}/language/7/` };
const en = { name: 'en', url: `${API_BASE}/language/9/` };

export function relaciones(
  doble: string[],
  mitad: string[] = [],
  nada: string[] = [],
): ApiDamageRelations {
  return {
    double_damage_from: doble.map((t) => recurso(t, 'type')),
    half_damage_from: mitad.map((t) => recurso(t, 'type')),
    no_damage_from: nada.map((t) => recurso(t, 'type')),
  };
}

export function eslabon(nombre: string, id: number, hijos: ApiChainLink[] = [], nivel?: number): ApiChainLink {
  return {
    species: recurso(nombre, 'pokemon-species', id),
    evolution_details:
      nivel === undefined
        ? []
        : [
            {
              trigger: recurso('level-up', 'evolution-trigger', 1),
              min_level: nivel,
              item: null,
              held_item: null,
              known_move: null,
              known_move_type: null,
              location: null,
              min_happiness: null,
              min_affection: null,
              time_of_day: '',
            },
          ],
    evolves_to: hijos,
  };
}

export const pikachu: ApiPokemon = {
  id: 25,
  name: 'pikachu',
  height: 4,
  weight: 60,
  species: recurso('pikachu', 'pokemon-species', 25),
  types: [{ slot: 1, type: recurso('electric', 'type', 13) }],
  abilities: [
    { slot: 1, is_hidden: false, ability: recurso('static', 'ability', 9) },
    { slot: 3, is_hidden: true, ability: recurso('lightning-rod', 'ability', 31) },
  ],
  stats: [
    { base_stat: 35, stat: recurso('hp', 'stat', 1) },
    { base_stat: 55, stat: recurso('attack', 'stat', 2) },
    { base_stat: 40, stat: recurso('defense', 'stat', 3) },
    { base_stat: 50, stat: recurso('special-attack', 'stat', 4) },
    { base_stat: 50, stat: recurso('special-defense', 'stat', 5) },
    { base_stat: 90, stat: recurso('speed', 'stat', 6) },
  ],
  sprites: { front_default: null, other: { 'official-artwork': { front_default: 'pikachu.png' } } },
  moves: [
    {
      move: recurso('thunder-shock', 'move', 84),
      version_group_details: [
        {
          level_learned_at: 1,
          move_learn_method: recurso('level-up', 'move-learn-method', 1),
          version_group: recurso('scarlet-violet', 'version-group', 25),
        },
      ],
    },
  ],
};

export const especiePikachu: ApiPokemonSpecies = {
  id: 25,
  name: 'pikachu',
  names: [
    { name: 'Pikachu', language: en },
    { name: 'Pikachu', language: es },
  ],
  genera: [
    { genus: 'Mouse Pokémon', language: en },
    { genus: 'Pokémon Ratón', language: es },
  ],
  flavor_text_entries: [
    { flavor_text: 'Cuando se\nenfada,\fdescarga energía.', language: es, version: recurso('x', 'version', 23) },
  ],
  evolution_chain: { url: `${API_BASE}/evolution-chain/10/` },
  generation: recurso('generation-i', 'generation', 1),
  is_legendary: false,
  is_mythical: false,
};

export const cadenaPikachu: ApiEvolutionChain = {
  id: 10,
  chain: eslabon('pichu', 172, [eslabon('pikachu', 25, [eslabon('raichu', 26, [], 30)], 15)]),
};

/** Índice de /pokemon-species con unas cuantas especies. */
export const indice = {
  count: 3,
  next: null,
  previous: null,
  results: [
    recurso('bulbasaur', 'pokemon-species', 1),
    recurso('ivysaur', 'pokemon-species', 2),
    recurso('pikachu', 'pokemon-species', 25),
  ],
};

/**
 * Sustituye fetch: responde con `rutas[ruta]` (ruta sin API_BASE, p. ej. "/pokemon/25")
 * y 404 para lo demás. Devuelve el mock para revisar llamadas.
 */
export function simularFetch(rutas: Record<string, unknown>) {
  const mock = vi.fn(async (entrada: RequestInfo | URL) => {
    const ruta = String(entrada).replace(API_BASE, '');
    const encontrado = Object.prototype.hasOwnProperty.call(rutas, ruta);
    return {
      ok: encontrado,
      status: encontrado ? 200 : 404,
      json: async () => rutas[ruta],
    } as Response;
  });
  vi.stubGlobal('fetch', mock);
  return mock;
}
