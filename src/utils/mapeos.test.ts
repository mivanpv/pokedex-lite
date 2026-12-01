import { eslabon, especiePikachu, pikachu, recurso } from '../test/fixtures';
import type { ApiPokemonMove } from '../types/pokeapi';
import {
  elegirGrupoVersion,
  idsDeTipo,
  mapearCadena,
  mapearEspecie,
  mapearMovimientos,
  mapearPokemon,
} from './mapeos';

function movimiento(id: number, grupos: [string, number, string, number][]): ApiPokemonMove {
  return {
    move: recurso(`move-${id}`, 'move', id),
    version_group_details: grupos.map(([grupo, grupoId, metodo, nivel]) => ({
      level_learned_at: nivel,
      move_learn_method: recurso(metodo, 'move-learn-method', 1),
      version_group: recurso(grupo, 'version-group', grupoId),
    })),
  };
}

describe('mapearPokemon y mapearEspecie', () => {
  it('convierte el detalle', () => {
    const d = mapearPokemon(pikachu);
    expect(d.alturaM).toBe(0.4);
    expect(d.pesoKg).toBe(6);
    expect(d.tipos).toEqual(['electric']);
    expect(d.imagen).toBe('pikachu.png');
    expect(d.habilidades[1]).toEqual({ slug: 'lightning-rod', nombre: 'Lightning Rod', oculta: true });
    expect(d.estadisticas[0]).toEqual({ id: 'hp', nombre: 'PS', valor: 35 });
  });

  it('especie en español y con texto limpio', () => {
    const e = mapearEspecie(especiePikachu);
    expect(e.categoria).toBe('Pokémon Ratón');
    expect(e.descripcion).toBe('Cuando se enfada, descarga energía.');
    expect(e.generacion).toBe(1);
  });
});

describe('idsDeTipo', () => {
  it('descarta formas con id mayor a 1025', () => {
    const ids = idsDeTipo({
      id: 13,
      name: 'electric',
      damage_relations: { double_damage_from: [], half_damage_from: [], no_damage_from: [] },
      pokemon: [
        { slot: 1, pokemon: recurso('pikachu', 'pokemon', 25) },
        { slot: 1, pokemon: recurso('pikachu-rock-star', 'pokemon', 10080) },
      ],
    });
    expect([...ids]).toEqual([25]);
  });
});

describe('mapearCadena', () => {
  it('Eevee: ramas múltiples y especies fuera de rango sin enlace', () => {
    const raiz = mapearCadena(
      eslabon('eevee', 133, [eslabon('vaporeon', 134, [], 1), eslabon('jolteon', 135, []), eslabon('futuro', 1100, [])]),
    );
    expect(raiz.condicion).toBeNull();
    expect(raiz.evolucionaA.map((n) => n.slug)).toEqual(['vaporeon', 'jolteon', 'futuro']);
    expect(raiz.evolucionaA[0]?.condicion).toBe('Nivel 1');
    expect(raiz.evolucionaA[2]?.enRango).toBe(false);
  });
});

describe('movimientos', () => {
  it('elige el juego más reciente con al menos 10 movimientos', () => {
    const movs = Array.from({ length: 12 }, (_, i) =>
      movimiento(i + 1, [
        ['sword-shield', 20, 'level-up', i],
        ...(i < 3 ? ([['the-indigo-disk', 27, 'tutor', 0]] as [string, number, string, number][]) : []),
      ]),
    );
    expect(elegirGrupoVersion(movs)).toBe('sword-shield');
  });

  it('ignora los juegos japoneses de 1996 aunque tengan id más alto', () => {
    const movs = Array.from({ length: 12 }, (_, i) =>
      movimiento(i + 1, [
        ['lets-go-pikachu-lets-go-eevee', 19, 'level-up', i],
        ['red-green-japan', 28, 'level-up', i],
        ['blue-japan', 29, 'level-up', i],
      ]),
    );
    expect(elegirGrupoVersion(movs)).toBe('lets-go-pikachu-lets-go-eevee');
  });

  it('si ninguno llega a 10, usa el más reciente', () => {
    expect(elegirGrupoVersion([movimiento(1, [['x-y', 15, 'egg', 0], ['sun-moon', 17, 'egg', 0]])])).toBe('sun-moon');
    expect(elegirGrupoVersion([])).toBeNull();
  });

  it('filtra por juego, se queda con el nivel más bajo y ordena por nivel', () => {
    const lista = mapearMovimientos(
      [
        movimiento(1, [['scarlet-violet', 25, 'level-up', 20], ['scarlet-violet', 25, 'level-up', 5]]),
        movimiento(2, [['scarlet-violet', 25, 'level-up', 1], ['x-y', 15, 'level-up', 99]]),
        movimiento(3, [['scarlet-violet', 25, 'machine', 0]]),
      ],
      'scarlet-violet',
    );
    expect(lista.map((m) => [m.id, m.metodo, m.nivel])).toEqual([
      [2, 'level-up', 1],
      [1, 'level-up', 5],
      [3, 'machine', null],
    ]);
  });
});
