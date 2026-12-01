import type { Estadistica } from '../../types/pokemon';

/** Valor base más alto posible (Blissey, PS 255). */
const MAXIMO = 255;

export function StatBar({ estadistica }: { estadistica: Estadistica }) {
  const porcentaje = Math.min(100, (estadistica.valor / MAXIMO) * 100);
  return (
    <div className="grid grid-cols-[7rem_2.5rem_1fr] items-center gap-3 text-sm">
      <span className="text-zinc-400">{estadistica.nombre}</span>
      <span className="text-right font-semibold tabular-nums">{estadistica.valor}</span>
      <div
        className="h-2 overflow-hidden rounded-full bg-zinc-800"
        role="meter"
        aria-label={estadistica.nombre}
        aria-valuenow={estadistica.valor}
        aria-valuemin={0}
        aria-valuemax={MAXIMO}
      >
        <div className="h-full rounded-full bg-zinc-300" style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}

export default function StatsPanel({ estadisticas }: { estadisticas: readonly Estadistica[] }) {
  const total = estadisticas.reduce((suma, e) => suma + e.valor, 0);
  return (
    <div className="space-y-2">
      {estadisticas.map((e) => (
        <StatBar key={e.id} estadistica={e} />
      ))}
      <div className="grid grid-cols-[7rem_2.5rem_1fr] gap-3 border-t border-zinc-800 pt-2 text-sm">
        <span className="font-semibold">Total</span>
        <span className="text-right font-bold tabular-nums">{total}</span>
      </div>
    </div>
  );
}
