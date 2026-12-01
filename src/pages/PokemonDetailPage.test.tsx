import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { limpiarCache } from '../api/pokeapi';
import {
  cadenaPikachu,
  especiePikachu,
  indice,
  pikachu,
  recurso,
  relaciones,
  simularFetch,
} from '../test/fixtures';

function renderEn(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

afterEach(() => {
  limpiarCache();
});

describe('PokemonDetailPage', () => {
  it('muestra datos, debilidades y movimientos en español', async () => {
    simularFetch({
      '/pokemon-species?limit=1025&offset=0': indice,
      '/pokemon/25': pikachu,
      '/pokemon-species/25': especiePikachu,
      '/evolution-chain/10/': cadenaPikachu,
      '/type/electric': {
        id: 13,
        name: 'electric',
        damage_relations: relaciones(['ground'], ['flying', 'steel', 'electric']),
        pokemon: [],
      },
      '/move/84': {
        id: 84,
        name: 'thunder-shock',
        names: [{ name: 'Impactrueno', language: { name: 'es', url: '' } }],
        type: recurso('electric', 'type', 13),
        damage_class: recurso('special', 'move-damage-class', 3),
        power: 40,
        accuracy: 100,
        pp: 30,
      },
    });
    renderEn('/pokemon/25');

    expect(await screen.findByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument();
    expect(await screen.findByText('Cuando se enfada, descarga energía.')).toBeInTheDocument();
    expect(screen.getByText('0.4 m')).toBeInTheDocument();

    const tipos = (await screen.findByText('Débil a')).closest('div')!;
    expect(within(tipos).getByText('Tierra')).toBeInTheDocument();

    expect(await screen.findByText('Impactrueno')).toBeInTheDocument();
    expect(await screen.findByText('Raichu')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Movimientos (Escarlata y Púrpura)' })).toBeInTheDocument();
  });

  it('id fuera de rango muestra 404 sin pedir a la API', () => {
    const fetchMock = simularFetch({});
    renderEn('/pokemon/2000');
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining('/pokemon/2000'));
  });
});
