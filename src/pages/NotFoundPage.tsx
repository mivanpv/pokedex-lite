import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-bold text-zinc-600">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Página no encontrada</h1>
      <p className="mt-2 text-zinc-400">La dirección que buscas no existe.</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
