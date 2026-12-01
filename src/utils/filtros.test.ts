import type { PokemonResumen } from '../types/pokemon';
import { filtrarIndice } from './filtros';

const p = (id: number, slug: string, nombre: string): PokemonResumen => ({ id, slug, nombre, imagen: '' });
const indice = [p(1, 'bulbasaur', 'Bulbasaur'), p(25, 'pikachu', 'Pikachu'), p(122, 'mr-mime', 'Mr. Mime')];

describe('filtrarIndice', () => {
  it('sin filtros devuelve todo', () => {
    expect(filtrarIndice(indice, '', null, null)).toHaveLength(3);
  });

  it('número exacto, con o sin ceros', () => {
    expect(filtrarIndice(indice, '25', null, null).map((x) => x.id)).toEqual([25]);
    expect(filtrarIndice(indice, '025', null, null).map((x) => x.id)).toEqual([25]);
    expect(filtrarIndice(indice, '2', null, null)).toHaveLength(0);
  });

  it('texto contenido, sin importar mayúsculas ni signos', () => {
    expect(filtrarIndice(indice, 'CHU', null, null).map((x) => x.id)).toEqual([25]);
    expect(filtrarIndice(indice, 'mr mime', null, null).map((x) => x.id)).toEqual([122]);
  });

  it('cruza tipo y generación', () => {
    expect(filtrarIndice(indice, '', new Set([1, 25]), new Set([25, 122])).map((x) => x.id)).toEqual([25]);
  });
});
