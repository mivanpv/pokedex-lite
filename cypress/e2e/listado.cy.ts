import { TOTAL, fallarIndiceUnaVez } from '../support/api';

const tarjetas = () => cy.get('main ul > li');

describe('Listado', () => {
  it('carga en lotes de 24 con scroll infinito', () => {
    cy.visit('/');
    cy.contains(`${TOTAL} Pokémon`);
    tarjetas().should('have.length', 24);

    cy.scrollTo('bottom');
    tarjetas().should('have.length', 48);
    cy.scrollTo('bottom');
    tarjetas().should('have.length', TOTAL);
    cy.contains('Cargando más…').should('not.exist');
  });

  it('busca por nombre y por número, y guarda la búsqueda en la URL', () => {
    cy.visit('/');
    cy.get('input[type=search]').type('pika');
    cy.contains('1 Pokémon');
    cy.url().should('include', 'q=pika');
    tarjetas().should('have.length', 1).and('contain', 'Pikachu');

    cy.get('input[type=search]').clear().type('4');
    cy.contains('1 Pokémon');
    tarjetas().first().should('contain', 'Charmander').and('contain', '#0004');

    cy.get('input[type=search]').clear().type('zzz');
    cy.contains('No se encontraron Pokémon.');
  });

  it('filtra por tipo (sin formas) y por generación, y limpia los filtros', () => {
    cy.visit('/');
    cy.get('select').first().select('Eléctrico');
    cy.url().should('include', 'tipo=electric');
    cy.contains('2 Pokémon');
    tarjetas().should('contain', 'Pikachu').and('contain', 'Raichu');

    cy.get('select').eq(1).select('Generación I');
    cy.url().should('include', 'gen=1');
    cy.contains('2 Pokémon');

    cy.contains('button', 'Limpiar filtros').click();
    cy.contains(`${TOTAL} Pokémon`);
    cy.url().should('not.include', 'tipo=');
    cy.get('select').first().should('have.value', '');
  });

  it('muestra el error y se recupera con Reintentar', () => {
    fallarIndiceUnaVez();
    cy.visit('/');
    cy.wait('@indiceFallido');
    cy.get('[role=alert]').should('contain', 'PokéAPI respondió con un error (503).');
    cy.contains('button', 'Reintentar').click();
    cy.contains(`${TOTAL} Pokémon`);
    cy.get('[role=alert]').should('not.exist');
  });
});
