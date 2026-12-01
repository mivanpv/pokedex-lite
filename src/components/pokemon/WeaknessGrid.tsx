import type { EfectoTipo, Multiplicador, ResumenDefensivo } from '../../types/pokemon';
import TypeBadge from './TypeBadge';

const TEXTO_MULTIPLICADOR: Record<Multiplicador, string> = {
  0: 'x0',
  0.25: 'x¼',
  0.5: 'x½',
  1: 'x1',
  2: 'x2',
  4: 'x4',
};

function Grupo({ titulo, efectos }: { titulo: string; efectos: EfectoTipo[] }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-zinc-300">{titulo}</h3>
      {efectos.length === 0 ? (
        <p className="text-sm text-zinc-500">Ninguna</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {efectos.map((e) => (
            <li key={e.tipo}>
              <TypeBadge tipo={e.tipo} sufijo={TEXTO_MULTIPLICADOR[e.multiplicador]} pequeno />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function WeaknessGrid({ resumen }: { resumen: ResumenDefensivo }) {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      <Grupo titulo="Débil a" efectos={resumen.debilidades} />
      <Grupo titulo="Resiste" efectos={resumen.resistencias} />
      <Grupo titulo="Inmune a" efectos={resumen.inmunidades} />
    </div>
  );
}
