import { useEffect, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { NoEncontradoError } from '../api/pokeapi';
import EvolutionChain from '../components/pokemon/EvolutionChain';
import MovesTable from '../components/pokemon/MovesTable';
import PokemonImage from '../components/pokemon/PokemonImage';
import StatsPanel from '../components/pokemon/StatBar';
import TypeBadge from '../components/pokemon/TypeBadge';
import WeaknessGrid from '../components/pokemon/WeaknessGrid';
import ErrorMessage from '../components/ui/ErrorMessage';
import Spinner from '../components/ui/Spinner';
import {
  useCadenaEvolutiva,
  useDebilidades,
  useEspecie,
  useMovimientos,
  usePokemon,
} from '../hooks/useDetalle';
import { useIndice } from '../hooks/useListado';
import { formatearAltura, formatearPeso, formatearSlug, numeroPokedex } from '../utils/formato';
import { MAX_POKEMON, MIN_POKEMON, parsearIdRuta } from '../utils/ids';
import { NOMBRE_GRUPO_VERSION } from '../utils/traducciones';
import NotFoundPage from './NotFoundPage';

/** Estado que el listado pasa a la ruta para que "Volver" conserve los filtros. */
export interface EstadoNavegacion {
  desde?: string;
}

const ENLACE =
  'rounded-lg px-2 py-1 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400';

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
      <h2 className="mb-4 text-lg font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}

export default function PokemonDetailPage() {
  const params = useParams();
  const location = useLocation();
  const desde = (location.state as EstadoNavegacion | null)?.desde ?? '';
  const id = parsearIdRuta(params.id);

  const pokemon = usePokemon(id);
  const especie = useEspecie(id);
  const cadena = useCadenaEvolutiva(especie.datos?.cadenaEvolutivaUrl ?? null);
  const debilidades = useDebilidades(pokemon.datos?.detalle.tipos ?? null);
  const { grupoVersion, movimientos } = useMovimientos(pokemon.datos?.movimientosApi ?? null);
  const indice = useIndice(); // para los nombres de anterior/siguiente (ya en caché)

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (id == null || pokemon.error instanceof NoEncontradoError) return <NotFoundPage />;

  const nombreDe = (n: number) => indice.datos?.find((p) => p.id === n)?.nombre ?? '';
  const anterior = id > MIN_POKEMON ? id - 1 : null;
  const siguiente = id < MAX_POKEMON ? id + 1 : null;

  const navegacion = (
    <nav className="mb-6 flex flex-wrap items-center justify-between gap-2">
      <Link to={{ pathname: '/', search: desde }} className={ENLACE}>
        ← Volver al listado
      </Link>
      <div className="flex gap-1">
        {anterior && (
          <Link to={`/pokemon/${anterior}`} state={{ desde }} className={ENLACE}>
            ‹ {numeroPokedex(anterior)} {nombreDe(anterior)}
          </Link>
        )}
        {siguiente && (
          <Link to={`/pokemon/${siguiente}`} state={{ desde }} className={ENLACE}>
            {numeroPokedex(siguiente)} {nombreDe(siguiente)} ›
          </Link>
        )}
      </div>
    </nav>
  );

  if (pokemon.error) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6">
        {navegacion}
        <ErrorMessage mensaje={pokemon.error.message} onReintentar={pokemon.recargar} />
      </main>
    );
  }

  if (!pokemon.datos) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-6">
        {navegacion}
        <Spinner etiqueta="Cargando Pokémon…" />
      </main>
    );
  }

  const p = pokemon.datos.detalle;
  const e = especie.datos;
  const nombre = e?.nombre ?? p.nombre;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      {navegacion}

      <section className="grid gap-6 md:grid-cols-[18rem_1fr]">
        <div className="aspect-square rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          <PokemonImage src={p.imagen} alt={nombre} className="h-full w-full" diferida={false} />
        </div>

        <div>
          <p className="text-sm font-medium text-zinc-500">{numeroPokedex(p.id)}</p>
          <h1 className="text-4xl font-bold tracking-tight">{nombre}</h1>
          {e && (
            <p className="mt-1 text-zinc-400">
              {[e.categoria, `Generación ${e.generacion}`, e.legendario && 'Legendario', e.mitico && 'Singular']
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {p.tipos.map((t) => (
              <TypeBadge key={t} tipo={t} />
            ))}
          </div>

          {especie.cargando && <Spinner etiqueta="Cargando descripción…" />}
          {especie.error && (
            <div className="mt-4">
              <ErrorMessage mensaje={especie.error.message} onReintentar={especie.recargar} />
            </div>
          )}
          {e?.descripcion && <p className="mt-4 leading-relaxed text-zinc-300">{e.descripcion}</p>}

          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-zinc-500">Altura</dt>
              <dd className="font-semibold">{formatearAltura(p.alturaM)}</dd>
            </div>
            <div>
              <dt className="text-zinc-500">Peso</dt>
              <dd className="font-semibold">{formatearPeso(p.pesoKg)}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-zinc-500">Habilidades</dt>
              <dd>
                <ul>
                  {p.habilidades.map((h) => (
                    <li key={h.slug} className="font-semibold">
                      {h.nombre}
                      {h.oculta && <span className="ml-1 font-normal text-zinc-500">(oculta)</span>}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <Seccion titulo="Estadísticas base">
        <StatsPanel estadisticas={p.estadisticas} />
      </Seccion>

      <Seccion titulo="Evolución">
        {cadena.datos ? (
          <EvolutionChain raiz={cadena.datos} actualId={p.id} desde={desde} />
        ) : cadena.error ? (
          <ErrorMessage mensaje={cadena.error.message} onReintentar={cadena.recargar} />
        ) : especie.error || (e && !e.cadenaEvolutivaUrl) ? (
          <p className="text-sm text-zinc-500">No disponible.</p>
        ) : (
          <Spinner />
        )}
      </Seccion>

      <Seccion titulo="Tipos">
        {debilidades.datos ? (
          <WeaknessGrid resumen={debilidades.datos} />
        ) : debilidades.error ? (
          <ErrorMessage mensaje={debilidades.error.message} onReintentar={debilidades.recargar} />
        ) : (
          <Spinner />
        )}
      </Seccion>

      <Seccion
        titulo={
          grupoVersion
            ? `Movimientos (${NOMBRE_GRUPO_VERSION[grupoVersion] ?? formatearSlug(grupoVersion)})`
            : 'Movimientos'
        }
      >
        <MovesTable key={p.id} movimientos={movimientos} />
      </Seccion>
    </main>
  );
}
