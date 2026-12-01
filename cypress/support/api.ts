// Respuestas falsas de PokéAPI para Cypress. Ninguna prueba sale a la red.

const BASE = 'https://pokeapi.co/api/v2';
const HOST = 'pokeapi.co';

const r = (name: string, ruta: string, id: number | string = name) => ({ name, url: `${BASE}/${ruta}/${id}/` });
const es = { name: 'es', url: '' };
const en = { name: 'en', url: '' };

/** Total de especies del índice falso (más de 2 lotes de 24 para probar el scroll infinito). */
export const TOTAL = 60;

const NOMBRES: Record<number, string> = {
  1: 'bulbasaur',
  4: 'charmander',
  25: 'pikachu',
  26: 'raichu',
};
export const slugDe = (id: number) => NOMBRES[id] ?? `especie-${id}`;

function pokemon(id: number, tipos: string[], movimientos: unknown[] = []) {
  return {
    id,
    name: slugDe(id),
    height: 10,
    weight: 100,
    species: r(slugDe(id), 'pokemon-species', id),
    types: tipos.map((t, i) => ({ slot: i + 1, type: r(t, 'type') })),
    abilities: [{ slot: 1, is_hidden: false, ability: r('overgrow', 'ability', 65) }],
    stats: ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'].map((s) => ({
      base_stat: 50,
      stat: r(s, 'stat'),
    })),
    sprites: { front_default: null, other: { 'official-artwork': { front_default: null } } },
    moves: movimientos,
  };
}

function especie(id: number, cadena: number, extra: Record<string, unknown> = {}) {
  return {
    id,
    name: slugDe(id),
    names: [{ name: slugDe(id).replace(/^./, (c) => c.toUpperCase()), language: es }],
    genera: [{ genus: 'Pokémon de prueba', language: es }],
    flavor_text_entries: [{ flavor_text: 'Descripción de prueba.', language: es, version: r('x', 'version', 23) }],
    evolution_chain: { url: `${BASE}/evolution-chain/${cadena}/` },
    generation: r('generation-i', 'generation', 1),
    is_legendary: false,
    is_mythical: false,
    ...extra,
  };
}

const eslabon = (nombre: string, id: number, hijos: unknown[] = [], nivel?: number) => ({
  species: r(nombre, 'pokemon-species', id),
  evolution_details:
    nivel === undefined
      ? []
      : [
          {
            trigger: r('level-up', 'evolution-trigger', 1),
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
});

const mov = (nombre: string, id: number, metodo: string, nivel: number) => ({
  move: r(nombre, 'move', id),
  version_group_details: [
    {
      level_learned_at: nivel,
      move_learn_method: r(metodo, 'move-learn-method'),
      version_group: r('scarlet-violet', 'version-group', 25),
    },
  ],
});

const relaciones = (doble: string[], mitad: string[] = [], nada: string[] = []) => ({
  double_damage_from: doble.map((t) => r(t, 'type')),
  half_damage_from: mitad.map((t) => r(t, 'type')),
  no_damage_from: nada.map((t) => r(t, 'type')),
});

const tipo = (nombre: string, rel: ReturnType<typeof relaciones>, ids: number[]) => ({
  id: 1,
  name: nombre,
  damage_relations: rel,
  pokemon: ids.map((id) => ({ slot: 1, pokemon: r(id > 10000 ? `forma-${id}` : slugDe(id), 'pokemon', id) })),
});

const ruta = (pathname: string) => ({ hostname: HOST, pathname: `/api/v2${pathname}` });

/**
 * Registra los intercept. Cypress da prioridad al último registrado, así que primero
 * van el comodín (404) y los genéricos, y al final los específicos.
 */
export function registrarApi(): void {
  // Comodín: cualquier otra ruta de PokéAPI responde 404.
  cy.intercept({ hostname: HOST }, { statusCode: 404, body: 'Not Found' });
  // Imágenes: sin red; la app muestra su placeholder.
  cy.intercept({ hostname: 'raw.githubusercontent.com' }, { statusCode: 404, body: '' });

  // Genéricos para cualquier id 1–60.
  cy.intercept({ hostname: HOST, pathname: /^\/api\/v2\/pokemon\/\d+$/ }, (req) => {
    const id = Number(req.url.split('/').pop());
    req.reply(id >= 1 && id <= TOTAL ? pokemon(id, ['normal']) : { statusCode: 404, body: 'Not Found' });
  });
  cy.intercept({ hostname: HOST, pathname: /^\/api\/v2\/pokemon-species\/\d+$/ }, (req) => {
    const id = Number(req.url.split('/').pop());
    req.reply(especie(id, 900 + id));
  });
  cy.intercept({ hostname: HOST, pathname: /^\/api\/v2\/evolution-chain\/\d+\/$/ }, (req) => {
    const id = Number(req.url.split('/').filter(Boolean).pop()) - 900;
    req.reply({ id: 900 + id, chain: eslabon(slugDe(id), id) });
  });
  cy.intercept(ruta('/type/normal'), tipo('normal', relaciones(['fighting'], [], ['ghost']), []));

  // Índice y filtros.
  cy.intercept(
    { hostname: HOST, pathname: '/api/v2/pokemon-species', query: { limit: '1025' } },
    {
      count: TOTAL,
      next: null,
      previous: null,
      results: Array.from({ length: TOTAL }, (_, i) => r(slugDe(i + 1), 'pokemon-species', i + 1)),
    },
  ).as('indice');
  cy.intercept(
    ruta('/type/electric'),
    tipo('electric', relaciones(['ground'], ['flying', 'steel', 'electric']), [25, 26, 10080]),
  );
  cy.intercept(ruta('/type/fire'), tipo('fire', relaciones(['water', 'ground', 'rock']), [4]));
  cy.intercept(ruta('/generation/1'), {
    id: 1,
    name: 'generation-i',
    pokemon_species: Array.from({ length: TOTAL }, (_, i) => r(slugDe(i + 1), 'pokemon-species', i + 1)),
  });

  // Pikachu completo.
  cy.intercept(
    ruta('/pokemon/25'),
    {
      ...pokemon(25, ['electric'], [mov('thunder-shock', 84, 'level-up', 1), mov('thunderbolt', 85, 'machine', 0)]),
      height: 4,
      weight: 60,
      abilities: [
        { slot: 1, is_hidden: false, ability: r('static', 'ability', 9) },
        { slot: 3, is_hidden: true, ability: r('lightning-rod', 'ability', 31) },
      ],
    },
  );
  cy.intercept(
    ruta('/pokemon-species/25'),
    especie(25, 10, {
      names: [{ name: 'Pikachu', language: es }],
      genera: [{ genus: 'Pokémon Ratón', language: es }],
      flavor_text_entries: [
        { flavor_text: 'Cuando se\nenfada,\fdescarga energía.', language: es, version: r('x', 'version', 23) },
      ],
    }),
  );
  cy.intercept(ruta('/evolution-chain/10/'), {
    id: 10,
    chain: eslabon('pichu', 172, [eslabon('pikachu', 25, [eslabon('raichu', 26, [], 30)], 15)]),
  });
  cy.intercept(ruta('/move/84'), {
    id: 84,
    name: 'thunder-shock',
    names: [{ name: 'Impactrueno', language: es }, { name: 'Thunder Shock', language: en }],
    type: r('electric', 'type'),
    damage_class: r('special', 'move-damage-class'),
    power: 40,
    accuracy: 100,
    pp: 30,
  });
  cy.intercept(ruta('/move/85'), {
    id: 85,
    name: 'thunderbolt',
    names: [{ name: 'Rayo', language: es }],
    type: r('electric', 'type'),
    damage_class: r('special', 'move-damage-class'),
    power: 90,
    accuracy: 100,
    pp: 15,
  });
}

/**
 * Hace que la siguiente petición del índice responda 503 (para probar "Reintentar").
 * No se usa forceNetworkError: Chromium reintenta solo un GET con la conexión cortada y
 * ese reintento ya cae en la respuesta normal, así que el error nunca se vería.
 */
export function fallarIndiceUnaVez(): void {
  cy.intercept(
    { hostname: HOST, pathname: '/api/v2/pokemon-species', query: { limit: '1025' }, times: 1 },
    { statusCode: 503, body: 'Service Unavailable' },
  ).as('indiceFallido');
}
