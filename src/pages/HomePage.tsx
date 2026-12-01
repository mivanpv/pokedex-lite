import { useEffect, useState } from 'react';
import PokemonGrid, { PokemonGridSkeleton } from '../components/pokemon/PokemonGrid';
import ErrorMessage from '../components/ui/ErrorMessage';
import SearchBar from '../components/ui/SearchBar';
import Select from '../components/ui/Select';
import Spinner from '../components/ui/Spinner';
import { useDebounce } from '../hooks/useDebounce';
import { useFiltros, useIndice, usePokemonFiltrados } from '../hooks/useListado';
import { useScrollInfinito } from '../hooks/useScrollInfinito';
import { GENERACIONES, NOMBRE_TIPO, TIPOS, esTipoId } from '../utils/traducciones';

const OPCIONES_TIPO = TIPOS.map((t) => ({ valor: t, etiqueta: NOMBRE_TIPO[t] }));
const OPCIONES_GEN = GENERACIONES.map((g) => ({ valor: String(g.numero), etiqueta: g.nombre }));

export default function HomePage() {
  const { filtros, actualizar } = useFiltros();
  const indice = useIndice();
  const filtrado = usePokemonFiltrados(indice.datos, filtros);

  // Texto del buscador: se escribe local y llega a la URL 300 ms después de dejar de teclear.
  const [texto, setTexto] = useState(filtros.q);
  const textoRetrasado = useDebounce(texto, 300);
  useEffect(() => {
    if (textoRetrasado !== filtros.q) actualizar({ q: textoRetrasado });
    // Solo reacciona al texto; si la URL cambia por "Limpiar filtros", no debe reescribirla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoRetrasado]);

  const listo = indice.datos != null && !filtrado.cargando && !filtrado.error;
  const { visibles, hayMas, refCentinela } = useScrollInfinito({
    total: filtrado.resultados.length,
    clave: `${filtros.q}|${filtros.tipo ?? ''}|${filtros.gen ?? ''}`,
    listo,
  });

  const hayFiltros = filtros.q !== '' || filtros.tipo != null || filtros.gen != null;
  const limpiar = () => {
    setTexto('');
    actualizar({ q: '', tipo: null, gen: null });
  };

  const error = indice.error ?? filtrado.error;
  const reintentar = indice.error ? indice.recargar : filtrado.recargar;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-10">
      <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-zinc-800 bg-zinc-950/90 px-4 py-3 backdrop-blur">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchBar valor={texto} onCambio={setTexto} />
          <Select
            etiqueta="Filtrar por tipo"
            todos="Todos los tipos"
            valor={filtros.tipo ?? ''}
            opciones={OPCIONES_TIPO}
            onCambio={(v) => actualizar({ tipo: esTipoId(v) ? v : null })}
          />
          <Select
            etiqueta="Filtrar por generación"
            todos="Todas las generaciones"
            valor={filtros.gen != null ? String(filtros.gen) : ''}
            opciones={OPCIONES_GEN}
            onCambio={(v) => actualizar({ gen: v ? Number(v) : null })}
          />
        </div>
        <div className="mt-2 flex min-h-7 items-center justify-between text-sm text-zinc-400">
          <span aria-live="polite">{listo ? `${filtrado.resultados.length} Pokémon` : ''}</span>
          {hayFiltros && (
            <button
              type="button"
              onClick={limpiar}
              className="rounded px-2 py-1 hover:bg-zinc-800 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {error ? (
        <ErrorMessage mensaje={error.message} onReintentar={reintentar} />
      ) : !listo ? (
        <PokemonGridSkeleton />
      ) : filtrado.resultados.length === 0 ? (
        <p className="py-16 text-center text-zinc-400">No se encontraron Pokémon.</p>
      ) : (
        <PokemonGrid pokemon={filtrado.resultados.slice(0, visibles)}>
          {hayMas && (
            <div ref={refCentinela}>
              <Spinner etiqueta="Cargando más…" />
            </div>
          )}
        </PokemonGrid>
      )}
    </main>
  );
}
