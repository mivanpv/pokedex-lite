import { relaciones } from '../test/fixtures';
import { calcularEfectividad, resumirDefensa } from './debilidades';

const planta = relaciones(['fire', 'ice', 'poison', 'flying', 'bug'], ['water', 'electric', 'grass', 'ground']);
const veneno = relaciones(['ground', 'psychic'], ['fighting', 'poison', 'bug', 'grass', 'fairy']);
const bicho = relaciones(['fire', 'flying', 'rock'], ['fighting', 'grass', 'ground']);
const acero = relaciones(
  ['fighting', 'ground', 'fire'],
  ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'dragon', 'steel', 'fairy'],
  ['poison'],
);
const tierra = relaciones(['water', 'grass', 'ice'], ['poison', 'rock'], ['electric']);

describe('calcularEfectividad', () => {
  it('Planta/Veneno: multiplica y se anulan los opuestos', () => {
    const t = calcularEfectividad([planta, veneno]);
    expect(t.fire).toBe(2);
    expect(t.psychic).toBe(2);
    expect(t.ground).toBe(1); // 0.5 × 2
    expect(t.bug).toBe(1); // 2 × 0.5
    expect(t.grass).toBe(0.25); // 0.5 × 0.5
    expect(t.normal).toBe(1);
  });

  it('Bicho/Acero: Fuego x4 e inmune a Veneno', () => {
    const t = calcularEfectividad([bicho, acero]);
    expect(t.fire).toBe(4);
    expect(t.poison).toBe(0);
    expect(t.grass).toBe(0.25);
  });

  it('ignora tipos no jugables', () => {
    const t = calcularEfectividad([relaciones(['stellar'])]);
    expect(Object.keys(t)).toHaveLength(18);
  });
});

describe('resumirDefensa', () => {
  it('agrupa y ordena debilidades de mayor a menor', () => {
    const r = resumirDefensa(calcularEfectividad([bicho, acero]));
    expect(r.debilidades).toEqual([{ tipo: 'fire', multiplicador: 4 }]);
    expect(r.inmunidades.map((e) => e.tipo)).toEqual(['poison']);
    expect(r.resistencias[0]?.multiplicador).toBe(0.25);
  });

  it('Tierra es inmune a Eléctrico', () => {
    const r = resumirDefensa(calcularEfectividad([tierra]));
    expect(r.inmunidades).toEqual([{ tipo: 'electric', multiplicador: 0 }]);
  });
});
