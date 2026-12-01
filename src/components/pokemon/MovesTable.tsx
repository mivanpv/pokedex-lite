import { useMemo, useState } from 'react';
import { useDetallesMovimientos } from '../../hooks/useDetalle';
import type { MetodoAprendizaje, MovimientoAprendido } from '../../types/pokemon';
import { METODOS, NOMBRE_CLASE, NOMBRE_METODO } from '../../utils/traducciones';
import TypeBadge from './TypeBadge';

interface Props {
  movimientos: readonly MovimientoAprendido[];
}

/** Nivel 0 en PokéAPI: se aprende al evolucionar. */
function textoNivel(nivel: number | null): string {
  if (nivel == null) return '—';
  return nivel === 0 ? 'Evo.' : String(nivel);
}

/**
 * Pestañas por método de aprendizaje. Solo se piden a la API (/move) los movimientos
 * de la pestaña abierta; mientras llegan se muestra el nombre en inglés.
 * Montar con `key` del Pokémon para reiniciar la pestaña al cambiar de Pokémon.
 */
export default function MovesTable({ movimientos }: Props) {
  const porMetodo = useMemo(() => {
    const grupos = new Map<MetodoAprendizaje, MovimientoAprendido[]>();
    for (const m of movimientos) {
      const lista = grupos.get(m.metodo) ?? [];
      lista.push(m);
      grupos.set(m.metodo, lista);
    }
    return grupos;
  }, [movimientos]);

  const disponibles = METODOS.filter((m) => porMetodo.has(m));
  const [activo, setActivo] = useState<MetodoAprendizaje | null>(disponibles[0] ?? null);
  const lista = useMemo(() => (activo ? porMetodo.get(activo) ?? [] : []), [activo, porMetodo]);
  const ids = useMemo(() => lista.map((m) => m.id), [lista]);
  const detalles = useDetallesMovimientos(ids);

  if (!activo || disponibles.length === 0) {
    return <p className="text-sm text-zinc-400">No hay movimientos registrados.</p>;
  }

  const porNivel = activo === 'level-up';

  return (
    <div>
      <div role="tablist" aria-label="Método de aprendizaje" className="mb-3 flex flex-wrap gap-2">
        {disponibles.map((metodo) => (
          <button
            key={metodo}
            type="button"
            role="tab"
            aria-selected={metodo === activo}
            onClick={() => setActivo(metodo)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
              metodo === activo ? 'bg-zinc-200 text-zinc-900' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {NOMBRE_METODO[metodo]}{' '}
            <span className="opacity-60">({porMetodo.get(metodo)?.length ?? 0})</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-zinc-900 text-xs uppercase text-zinc-400">
            <tr>
              {porNivel && <th className="px-3 py-2">Nivel</th>}
              <th className="px-3 py-2">Movimiento</th>
              <th className="px-3 py-2">Tipo</th>
              <th className="px-3 py-2">Clase</th>
              <th className="px-3 py-2 text-right">Poder</th>
              <th className="px-3 py-2 text-right">Precisión</th>
              <th className="px-3 py-2 text-right">PP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {lista.map((m) => {
              const d = detalles.get(m.id);
              return (
                <tr key={`${m.id}-${m.metodo}`} className="hover:bg-zinc-900/60">
                  {porNivel && <td className="px-3 py-2 tabular-nums text-zinc-400">{textoNivel(m.nivel)}</td>}
                  <td className="px-3 py-2 font-medium">{d?.nombre ?? m.nombre}</td>
                  <td className="px-3 py-2">{d ? <TypeBadge tipo={d.tipo} pequeno /> : '…'}</td>
                  <td className="px-3 py-2 text-zinc-300">{d ? (d.clase ? NOMBRE_CLASE[d.clase] : '—') : '…'}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{d ? (d.poder ?? '—') : '…'}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {d ? (d.precision != null ? `${d.precision}%` : '—') : '…'}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{d ? (d.pp ?? '—') : '…'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
