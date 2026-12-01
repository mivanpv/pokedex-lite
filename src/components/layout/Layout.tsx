import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded text-xl font-bold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
          >
            <img src="./favicon.svg" alt="" className="h-7 w-7" />
            Pokédex Lite
          </Link>
        </div>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-zinc-500">
          <p>
            Datos de{' '}
            <a
              href="https://pokeapi.co"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-zinc-300"
            >
              PokéAPI
            </a>
            . Proyecto no oficial, solo de consulta.
          </p>
          <p className="mt-1">Pokémon y sus nombres son marcas de Nintendo, Game Freak y Creatures.</p>
        </div>
      </footer>
    </div>
  );
}
