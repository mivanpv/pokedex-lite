const tarjetas = () => cy.get('main ul > li');

describe('Navegación', () => {
  it('"Volver al listado" conserva los filtros', () => {
    cy.visit('/#/?tipo=electric');
    cy.contains('2 Pokémon');
    cy.contains('a', 'Pikachu').click();
    cy.get('h1').should('have.text', 'Pikachu');

    cy.contains('a', 'Volver al listado').click();
    cy.url().should('include', 'tipo=electric');
    cy.get('select').first().should('have.value', 'electric');
    cy.contains('2 Pokémon');
  });

  it('al volver restaura las tarjetas cargadas y la posición del scroll', () => {
    cy.visit('/');
    cy.contains('60 Pokémon'); // esperar el listado real antes de hacer scroll
    tarjetas().should('have.length', 24);
    cy.scrollTo('bottom');
    tarjetas().should('have.length', 48);

    cy.contains('a', '#0040').scrollIntoView().click();
    cy.get('h1').should('have.text', 'Especie-40');

    cy.contains('a', 'Volver al listado').click();
    // Al bajar hasta #0040 el scroll infinito puede cargar el tercer lote (60); se restaura lo que hubiera.
    tarjetas().should('have.length.at.least', 48);
    cy.window().its('scrollY').should('be.greaterThan', 0);
    cy.contains('a', '#0040').should('be.visible');
  });

  it('muestra 404 en ids inválidos y rutas desconocidas', () => {
    cy.visit('/#/pokemon/2000');
    cy.contains('h1', 'Página no encontrada');
    cy.contains('a', 'Volver al inicio').click();
    cy.contains('60 Pokémon');

    cy.visit('/#/no-existe');
    cy.contains('h1', 'Página no encontrada');
  });

  describe('celular', () => {
    beforeEach(() => cy.viewport('iphone-x'));

    it('2 columnas y barra de filtros fija al hacer scroll', () => {
      cy.visit('/');
      cy.contains('60 Pokémon');
      tarjetas().then(($li) => {
        const tops = [...$li].slice(0, 3).map((li) => li.getBoundingClientRect().top);
        expect(tops[0]).to.equal(tops[1]); // 1.ª y 2.ª en la misma fila
        expect(tops[2]).to.be.greaterThan(tops[0]!); // la 3.ª baja de fila
      });

      cy.scrollTo(0, 1500);
      cy.get('input[type=search]').then(($input) => {
        const top = $input[0]!.getBoundingClientRect().top;
        expect(top).to.be.within(0, 80);
      });
    });

    it('la tabla de movimientos tiene scroll horizontal', () => {
      cy.visit('/#/pokemon/25');
      cy.get('[role=tabpanel]').should(($panel) => {
        expect($panel[0]!.scrollWidth).to.be.greaterThan($panel[0]!.clientWidth);
      });
    });
  });
});
