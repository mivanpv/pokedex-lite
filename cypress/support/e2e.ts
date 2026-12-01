import { registrarApi } from './api';

// Todas las pruebas arrancan con la API simulada y sin estado guardado.
beforeEach(() => {
  registrarApi();
  cy.clearAllSessionStorage();
});
