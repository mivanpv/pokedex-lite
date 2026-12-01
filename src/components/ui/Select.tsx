interface Opcion {
  valor: string;
  etiqueta: string;
}

interface Props {
  etiqueta: string;
  valor: string;
  opciones: readonly Opcion[];
  /** Texto de la opción vacía (sin filtro) */
  todos: string;
  onCambio: (valor: string) => void;
}

export default function Select({ etiqueta, valor, opciones, todos, onCambio }: Props) {
  return (
    <label className="block">
      <span className="sr-only">{etiqueta}</span>
      <select
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600 sm:w-48"
      >
        <option value="">{todos}</option>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.etiqueta}
          </option>
        ))}
      </select>
    </label>
  );
}
