interface Props {
  mensaje: string;
  onReintentar?: () => void;
}

export default function ErrorMessage({ mensaje, onReintentar }: Props) {
  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border border-red-900/60 bg-red-950/30 px-6 py-8 text-center"
    >
      <p className="text-sm text-red-200">{mensaje}</p>
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}
