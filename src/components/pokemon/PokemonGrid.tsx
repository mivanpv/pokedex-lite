import type { ReactNode } from 'react';
import type { PokemonResumen } from '../../types/pokemon';
import PokemonCard, { PokemonCardSkeleton } from './PokemonCard';

const CLASES_GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6';

interface Props {
  pokemon: readonly PokemonResumen[];
  /** Elemento al final de la lista (centinela del scroll infinito) */
  children?: ReactNode;
}

export default function PokemonGrid({ pokemon, children }: Props) {
  return (
    <>
      <ul className={CLASES_GRID}>
        {pokemon.map((p) => (
          <li key={p.id}>
            <PokemonCard pokemon={p} />
          </li>
        ))}
      </ul>
      {children}
    </>
  );
}

export function PokemonGridSkeleton({ cantidad = 24 }: { cantidad?: number }) {
  return (
    <div className={CLASES_GRID} role="status" aria-label="Cargando Pokémon">
      {Array.from({ length: cantidad }, (_, i) => (
        <PokemonCardSkeleton key={i} />
      ))}
    </div>
  );
}
