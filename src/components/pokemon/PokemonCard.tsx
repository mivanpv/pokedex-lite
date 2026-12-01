import { Link, useLocation } from 'react-router-dom';
import type { PokemonResumen } from '../../types/pokemon';
import { numeroPokedex } from '../../utils/formato';
import PokemonImage from './PokemonImage';

interface Props {
  pokemon: PokemonResumen;
}

export default function PokemonCard({ pokemon }: Props) {
  // Guarda los filtros actuales para que "Volver al listado" regrese a ellos.
  const { search } = useLocation();
  return (
    <Link
      to={`/pokemon/${pokemon.id}`}
      state={{ desde: search }}
      className="group flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-3 transition hover:border-zinc-600 hover:bg-zinc-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
    >
      <div className="aspect-square w-full">
        <PokemonImage
          src={pokemon.imagen}
          alt={pokemon.nombre}
          className="h-full w-full transition group-hover:scale-105"
        />
      </div>
      <span className="mt-2 text-xs font-medium text-zinc-500">{numeroPokedex(pokemon.id)}</span>
      <span className="truncate font-semibold">{pokemon.nombre}</span>
    </Link>
  );
}

/** Tarjeta gris de relleno mientras carga. */
export function PokemonCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col rounded-xl border border-zinc-800 bg-zinc-900 p-3">
      <div className="aspect-square w-full rounded-lg bg-zinc-800" />
      <div className="mt-2 h-3 w-12 rounded bg-zinc-800" />
      <div className="mt-1.5 h-4 w-24 rounded bg-zinc-800" />
    </div>
  );
}
