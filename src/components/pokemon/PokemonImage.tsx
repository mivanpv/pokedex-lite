import { useState } from 'react';

interface Props {
  src: string | null;
  alt: string;
  className?: string;
  /** false para la imagen principal del detalle (carga inmediata) */
  diferida?: boolean;
}

/** Imagen con placeholder si falta o falla la carga. */
export default function PokemonImage({ src, alt, className = '', diferida = true }: Props) {
  const [fallo, setFallo] = useState(false);

  if (!src || fallo) {
    return (
      <div
        role="img"
        aria-label={`${alt} (sin imagen)`}
        className={`flex items-center justify-center text-zinc-700 ${className}`}
      >
        <svg viewBox="0 0 32 32" className="h-1/3 w-1/3" aria-hidden="true">
          <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M2 16h28" stroke="currentColor" strokeWidth="2" />
          <circle cx="16" cy="16" r="4.5" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={diferida ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setFallo(true)}
      className={`object-contain ${className}`}
    />
  );
}
