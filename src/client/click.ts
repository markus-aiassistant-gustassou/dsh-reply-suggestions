/**
 * Decisão de clique usada pelo cliente.
 *
 * A regra pura vive em `src/click.ts` para os testes de host a cobrirem do
 * bundle compilado; aqui ela é apenas reexportada.
 *
 * @module dsh-reply-suggestions/client/click
 */

export { planSuggestionClick } from '../click.js';
export type { SuggestionClickInput, SuggestionClickPlan } from '../click.js';
