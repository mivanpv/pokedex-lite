import {
  decimetrosAMetros,
  formatearAltura,
  formatearPeso,
  formatearSlug,
  hectogramosAKilos,
  numeroPokedex,
} from './formato';

describe('formato', () => {
  it('convierte unidades de PokéAPI', () => {
    expect(decimetrosAMetros(4)).toBe(0.4);
    expect(hectogramosAKilos(60)).toBe(6);
  });

  it('formatea medidas en es-MX', () => {
    expect(formatearAltura(0.4)).toBe('0.4 m');
    expect(formatearPeso(6)).toBe('6 kg');
    expect(formatearPeso(999.9)).toBe('999.9 kg');
  });

  it('número de Pokédex con 4 dígitos', () => {
    expect(numeroPokedex(25)).toBe('#0025');
    expect(numeroPokedex(1025)).toBe('#1025');
  });

  it('slugs a nombres, con excepciones', () => {
    expect(formatearSlug('pikachu')).toBe('Pikachu');
    expect(formatearSlug('thunder-punch')).toBe('Thunder Punch');
    expect(formatearSlug('mr-mime')).toBe('Mr. Mime');
    expect(formatearSlug('nidoran-f')).toBe('Nidoran♀');
    expect(formatearSlug('ho-oh')).toBe('Ho-Oh');
  });
});
