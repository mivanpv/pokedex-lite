describe('Detalle', () => {
  beforeEach(() => {
    cy.visit('/#/pokemon/25');
  });

  it('muestra los datos generales en español', () => {
    cy.get('h1').should('have.text', 'Pikachu');
    cy.contains('#0025');
    cy.contains('Pokémon Ratón · Generación 1');
    cy.contains('Eléctrico');
    cy.contains('Cuando se enfada, descarga energía.');
    cy.contains('dd', '0.4 m');
    cy.contains('dd', '6 kg');
    cy.contains('li', 'Lightning Rod').should('contain', '(oculta)');
  });

  it('muestra estadísticas, debilidades y evolución', () => {
    cy.contains('section', 'Estadísticas base').within(() => {
      cy.get('[role=meter]').should('have.length', 6);
      cy.contains('Total').next().should('have.text', '300');
    });

    cy.contains('section', 'Tipos').within(() => {
      cy.contains('h3', 'Débil a').parent().should('contain', 'Tierra').and('contain', 'x2');
      cy.contains('h3', 'Resiste').parent().should('contain', 'Volador').and('contain', 'x½');
    });

    cy.contains('section', 'Evolución').within(() => {
      cy.contains('Pichu');
      cy.contains('Nivel 15');
      cy.contains('Nivel 30');
      cy.get('[aria-current=page]').should('contain', 'Pikachu');
    });
  });

  it('muestra los movimientos por pestaña con nombres en español', () => {
    cy.contains('h2', 'Movimientos (Escarlata y Púrpura)');
    cy.get('[role=tab][aria-selected=true]').should('contain', 'Por nivel');
    cy.get('[role=tabpanel]').should('contain', 'Impactrueno').and('contain', '40');

    cy.contains('[role=tab]', 'MT/MO').click();
    cy.get('[role=tabpanel]').should('contain', 'Rayo').and('contain', '90').and('not.contain', 'Impactrueno');
  });

  it('navega a la evolución y al siguiente Pokémon', () => {
    cy.contains('section', 'Evolución').contains('a', 'Raichu').click();
    cy.url().should('include', '/pokemon/26');
    cy.get('h1').should('have.text', 'Raichu');

    cy.contains('a', '#0025').click();
    cy.get('h1').should('have.text', 'Pikachu');
    cy.contains('a', '#0026').click();
    cy.url().should('include', '/pokemon/26');
  });
});
