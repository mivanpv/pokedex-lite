import type { TipoId } from '../../types/pokemon';
import { NOMBRE_TIPO } from '../../utils/traducciones';

// Clases completas (no interpoladas) para que Tailwind las incluya en el build.
const COLOR_TIPO: Record<TipoId, string> = {
  normal: 'bg-stone-500 text-white',
  fire: 'bg-orange-600 text-white',
  water: 'bg-blue-600 text-white',
  electric: 'bg-yellow-400 text-zinc-900',
  grass: 'bg-green-600 text-white',
  ice: 'bg-cyan-300 text-zinc-900',
  fighting: 'bg-red-700 text-white',
  poison: 'bg-purple-600 text-white',
  ground: 'bg-amber-600 text-white',
  flying: 'bg-indigo-300 text-zinc-900',
  psychic: 'bg-pink-500 text-white',
  bug: 'bg-lime-600 text-white',
  rock: 'bg-yellow-800 text-white',
  ghost: 'bg-violet-800 text-white',
  dragon: 'bg-indigo-600 text-white',
  dark: 'bg-neutral-700 text-white',
  steel: 'bg-slate-400 text-zinc-900',
  fairy: 'bg-pink-300 text-zinc-900',
};

interface Props {
  tipo: TipoId;
  /** Texto extra a la derecha, p. ej. "x2" */
  sufijo?: string;
  pequeno?: boolean;
}

export default function TypeBadge({ tipo, sufijo, pequeno = false }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-semibold ${COLOR_TIPO[tipo]} ${
        pequeno ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      {NOMBRE_TIPO[tipo]}
      {sufijo && <span className="font-bold opacity-80">{sufijo}</span>}
    </span>
  );
}
