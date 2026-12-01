import { Link } from 'react-router-dom';
import type { NodoEvolutivo } from '../../types/pokemon';
import { numeroPokedex } from '../../utils/formato';
import { urlIlustracion } from '../../utils/ids';
import PokemonImage from './PokemonImage';

interface Props {
  raiz: NodoEvolutivo;
  /** Id del Pokémon que se está viendo, para resaltarlo */
  actualId: number;
  /** Query string del listado, para conservar "Volver al listado" */
  desde?: string;
}

function Etapa({ nodo, actualId, desde }: { nodo: NodoEvolutivo; actualId: number; desde?: string }) {
  const actual = nodo.especieId === actualId;
  const contenido = (
    <>
      <PokemonImage src={urlIlustracion(nodo.especieId)} alt={nodo.nombre} className="h-20 w-20" />
      <span className="mt-1 text-xs text-zinc-500">{numeroPokedex(nodo.especieId)}</span>
      <span className="text-sm font-semibold">{nodo.nombre}</span>
    </>
  );
  const clases = `flex w-32 flex-col items-center rounded-xl border p-2 text-center ${
    actual ? 'border-zinc-400 bg-zinc-800' : 'border-zinc-800 bg-zinc-900'
  }`;

  if (!nodo.enRango || actual) {
    return (
      <div className={clases} aria-current={actual ? 'page' : undefined}>
        {contenido}
      </div>
    );
  }
  return (
    <Link
      to={`/pokemon/${nodo.especieId}`}
      state={{ desde }}
      className={`${clases} transition hover:border-zinc-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400`}
    >
      {contenido}
    </Link>
  );
}

function Rama({ nodo, actualId, desde }: { nodo: NodoEvolutivo; actualId: number; desde?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <Etapa nodo={nodo} actualId={actualId} desde={desde} />
      {nodo.evolucionaA.length > 0 && (
        <div className="flex flex-col gap-4">
          {nodo.evolucionaA.map((hijo) => (
            <div key={hijo.especieId} className="flex flex-col items-center gap-3 sm:flex-row">
              <div className="flex w-32 flex-col items-center text-center text-xs text-zinc-400">
                <span aria-hidden="true" className="text-lg leading-none text-zinc-600">
                  <span className="sm:hidden">↓</span>
                  <span className="hidden sm:inline">→</span>
                </span>
                {hijo.condicion}
              </div>
              <Rama nodo={hijo} actualId={actualId} desde={desde} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EvolutionChain({ raiz, actualId, desde }: Props) {
  if (raiz.evolucionaA.length === 0) {
    return <p className="text-sm text-zinc-400">Este Pokémon no evoluciona.</p>;
  }
  return (
    <div className="overflow-x-auto pb-2">
      <Rama nodo={raiz} actualId={actualId} desde={desde} />
    </div>
  );
}
