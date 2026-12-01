// Cliente de PokéAPI: fetch con caché en memoria, deduplicación de peticiones en vuelo,
// límite de concurrencia y cancelación por AbortSignal. Sin reintentos ni persistencia.

import type {
  ApiEvolutionChain,
  ApiGeneration,
  ApiListResponse,
  ApiMove,
  ApiPokemon,
  ApiPokemonSpecies,
  ApiType,
} from '../types/pokeapi';
import { MAX_POKEMON } from '../utils/ids';

export const API_BASE = 'https://pokeapi.co/api/v2';
const MAX_CONCURRENTES = 6;

// ---------- Errores ----------

/** La API respondió 404. El detalle lo convierte en la página 404. */
export class NoEncontradoError extends Error {
  constructor(public readonly url: string) {
    super('No se encontró el recurso solicitado.');
    this.name = 'NoEncontradoError';
  }
}

/** Fallo de red (status 0) o respuesta no exitosa distinta de 404. */
export class ApiError extends Error {
  constructor(
    public readonly url: string,
    public readonly status: number,
  ) {
    super(
      status === 0
        ? 'No se pudo conectar con PokéAPI. Revisa tu conexión.'
        : `PokéAPI respondió con un error (${status}).`,
    );
    this.name = 'ApiError';
  }
}

/** true si el error viene de cancelar la petición (el componente se desmontó). */
export function esAborto(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function errorAborto(): DOMException {
  return new DOMException('Petición cancelada', 'AbortError');
}

// ---------- Límite de concurrencia ----------

let activas = 0;
const cola: Array<() => void> = [];

function adquirirTurno(): Promise<void> {
  if (activas < MAX_CONCURRENTES) {
    activas++;
    return Promise.resolve();
  }
  return new Promise((resolve) => cola.push(resolve));
}

function liberarTurno(): void {
  const siguiente = cola.shift();
  if (siguiente) {
    siguiente(); // el turno pasa directo al siguiente; `activas` no cambia
  } else {
    activas--;
  }
}

// ---------- Caché y deduplicación ----------

const cache = new Map<string, unknown>();
const enVuelo = new Map<string, Promise<unknown>>();

async function descargar(url: string): Promise<unknown> {
  await adquirirTurno();
  try {
    let respuesta: Response;
    try {
      respuesta = await fetch(url);
    } catch {
      throw new ApiError(url, 0);
    }
    if (respuesta.status === 404) throw new NoEncontradoError(url);
    if (!respuesta.ok) throw new ApiError(url, respuesta.status);
    return await respuesta.json();
  } finally {
    liberarTurno();
  }
}

/**
 * Une la petición compartida con la señal de quien llama. Si la señal se aborta, solo se
 * rechaza la promesa de ese llamador; la descarga sigue y su resultado queda en caché
 * para los demás.
 */
function conSenal<T>(promesa: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promesa;
  if (signal.aborted) return Promise.reject(errorAborto());
  return new Promise<T>((resolve, reject) => {
    const alAbortar = () => reject(errorAborto());
    signal.addEventListener('abort', alAbortar, { once: true });
    promesa.then(resolve, reject).finally(() => signal.removeEventListener('abort', alAbortar));
  });
}

/** GET a una ruta (`/pokemon/25`) o URL completa de PokéAPI. */
export function getJson<T>(rutaOUrl: string, signal?: AbortSignal): Promise<T> {
  const url = rutaOUrl.startsWith('http') ? rutaOUrl : `${API_BASE}${rutaOUrl}`;

  if (cache.has(url)) return conSenal(Promise.resolve(cache.get(url) as T), signal);

  let promesa = enVuelo.get(url);
  if (!promesa) {
    promesa = descargar(url)
      .then((datos) => {
        cache.set(url, datos);
        return datos;
      })
      .finally(() => enVuelo.delete(url));
    enVuelo.set(url, promesa);
  }
  return conSenal(promesa as Promise<T>, signal);
}

/** Vacía caché y peticiones en vuelo (para pruebas). */
export function limpiarCache(): void {
  cache.clear();
  enVuelo.clear();
}

// ---------- Endpoints ----------

/**
 * Índice de especies 1–1025 (nombre y URL). Se usa /pokemon-species y no /pokemon porque
 * este último trae el nombre de la forma (p. ej. "deoxys-normal"); el id de especie coincide
 * con el del Pokémon por defecto en ese rango.
 */
export function obtenerIndice(signal?: AbortSignal) {
  return getJson<ApiListResponse>(`/pokemon-species?limit=${MAX_POKEMON}&offset=0`, signal);
}

export function obtenerPokemon(idOSlug: number | string, signal?: AbortSignal) {
  return getJson<ApiPokemon>(`/pokemon/${idOSlug}`, signal);
}

export function obtenerEspecie(idOSlug: number | string, signal?: AbortSignal) {
  return getJson<ApiPokemonSpecies>(`/pokemon-species/${idOSlug}`, signal);
}

/** Recibe la URL completa que viene en `species.evolution_chain.url`. */
export function obtenerCadenaEvolutiva(url: string, signal?: AbortSignal) {
  return getJson<ApiEvolutionChain>(url, signal);
}

export function obtenerTipo(tipo: string, signal?: AbortSignal) {
  return getJson<ApiType>(`/type/${tipo}`, signal);
}

export function obtenerGeneracion(numero: number, signal?: AbortSignal) {
  return getJson<ApiGeneration>(`/generation/${numero}`, signal);
}

export function obtenerMovimiento(idOSlug: number | string, signal?: AbortSignal) {
  return getJson<ApiMove>(`/move/${idOSlug}`, signal);
}
