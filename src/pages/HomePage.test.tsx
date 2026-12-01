import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { limpiarCache } from '../api/pokeapi';
import { indice, recurso, simularFetch } from '../test/fixtures';

function renderEn(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

afterEach(() => {
  limpiarCache();
  sessionStorage.clear();
});

describe('HomePage', () => {
  it('muestra el índice y filtra al buscar', async () => {
    simularFetch({ '/pokemon-species?limit=1025&offset=0': indice });
    renderEn('/');

    expect(await screen.findByText('Bulbasaur')).toBeInTheDocument();
    expect(screen.getByText('3 Pokémon')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox'), 'pika');
    expect(await screen.findByText('1 Pokémon')).toBeInTheDocument();
    expect(screen.queryByText('Bulbasaur')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Pikachu/ })).toHaveAttribute('href', '/pokemon/25');
  });

  it('filtra por tipo desde la URL e ignora formas', async () => {
    simularFetch({
      '/pokemon-species?limit=1025&offset=0': indice,
      '/type/electric': {
        id: 13,
        name: 'electric',
        damage_relations: { double_damage_from: [], half_damage_from: [], no_damage_from: [] },
        pokemon: [
          { slot: 1, pokemon: recurso('pikachu', 'pokemon', 25) },
          { slot: 1, pokemon: recurso('pikachu-rock-star', 'pokemon', 10080) },
        ],
      },
    });
    renderEn('/?tipo=electric');

    expect(await screen.findByText('1 Pokémon')).toBeInTheDocument();
    expect(screen.getByText('Pikachu')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Filtrar por tipo' })).toHaveValue('electric');
  });

  it('muestra error con Reintentar si falla el índice', async () => {
    const fetchMock = simularFetch({});
    fetchMock.mockRejectedValueOnce(new TypeError('sin red'));
    renderEn('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con PokéAPI');
    simularFetch({ '/pokemon-species?limit=1025&offset=0': indice });
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Bulbasaur')).toBeInTheDocument();
  });
});
