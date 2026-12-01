import { enRango, idDesdeUrl, parsearIdRuta } from './ids';

describe('ids', () => {
  it('extrae el id de una URL de PokéAPI', () => {
    expect(idDesdeUrl('https://pokeapi.co/api/v2/pokemon-species/25/')).toBe(25);
    expect(idDesdeUrl('https://pokeapi.co/api/v2/pokemon/10080')).toBe(10080);
    expect(idDesdeUrl('https://pokeapi.co/api/v2/pokemon/')).toBeNull();
  });

  it('rango 1–1025', () => {
    expect(enRango(1)).toBe(true);
    expect(enRango(1025)).toBe(true);
    expect(enRango(0)).toBe(false);
    expect(enRango(1026)).toBe(false);
    expect(enRango(10080)).toBe(false);
    expect(enRango(null)).toBe(false);
  });

  it('valida el parámetro de la ruta', () => {
    expect(parsearIdRuta('25')).toBe(25);
    expect(parsearIdRuta('2000')).toBeNull();
    expect(parsearIdRuta('pikachu')).toBeNull();
    expect(parsearIdRuta('2.5')).toBeNull();
    expect(parsearIdRuta(undefined)).toBeNull();
  });
});
