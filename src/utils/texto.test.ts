import { elegirTraduccion, limpiarTexto, normalizarBusqueda } from './texto';

const idioma = (name: string) => ({ name, url: '' });

describe('limpiarTexto', () => {
  it('quita saltos de línea y avance de página', () => {
    expect(limpiarTexto('Cuando se\nenfada,\fdescarga\n energía.')).toBe('Cuando se enfada, descarga energía.');
  });

  it('une palabras partidas con guion suave', () => {
    expect(limpiarTexto('elec­\ntricidad')).toBe('electricidad');
  });
});

describe('elegirTraduccion', () => {
  it('prefiere la última entrada en español', () => {
    const r = elegirTraduccion([
      { t: 'viejo', language: idioma('es') },
      { t: 'english', language: idioma('en') },
      { t: 'nuevo', language: idioma('es') },
    ]);
    expect(r?.t).toBe('nuevo');
  });

  it('usa inglés si no hay español, y null si no hay ninguno', () => {
    expect(elegirTraduccion([{ t: 'english', language: idioma('en') }])?.t).toBe('english');
    expect(elegirTraduccion([{ t: '日本', language: idioma('ja') }])).toBeNull();
  });
});

describe('normalizarBusqueda', () => {
  it('sin mayúsculas, acentos ni signos', () => {
    expect(normalizarBusqueda('Mr. Mime')).toBe('mrmime');
    expect(normalizarBusqueda('Flabébé')).toBe('flabebe');
  });
});
