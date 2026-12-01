interface Props {
  etiqueta?: string;
}

export default function Spinner({ etiqueta = 'Cargando…' }: Props) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-6 text-sm text-zinc-400">
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-200"
      />
      {etiqueta}
    </div>
  );
}
