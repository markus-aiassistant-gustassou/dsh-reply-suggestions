/**
 * Testes da decisão pura de clique.
 *
 * Campo vazio envia; rascunho ou anexo só preenchem; fase ocupada desabilita.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planSuggestionClick } from '../dist/click.js';

test('campo vazio e sem anexos envia a sugestão', () => {
  assert.deepEqual(
    planSuggestionClick({ draft: '', attachmentCount: 0, phase: 'plain', suggestion: 'Continuar' }),
    { action: 'send', draft: 'Continuar' },
  );
});

test('com anexo e campo vazio só preenche', () => {
  assert.deepEqual(
    planSuggestionClick({ draft: '   ', attachmentCount: 1, phase: 'plain', suggestion: 'Continuar' }),
    { action: 'fill', draft: 'Continuar' },
  );
});

test('com rascunho acrescenta depois de uma linha em branco', () => {
  assert.deepEqual(
    planSuggestionClick({ draft: 'Já escrevi isto  \n', attachmentCount: 0, phase: 'plain', suggestion: 'E isto' }),
    { action: 'fill', draft: 'Já escrevi isto\n\nE isto' },
  );
});

test('fase ocupada desabilita', () => {
  assert.deepEqual(
    planSuggestionClick({ draft: '', attachmentCount: 0, phase: 'sending', suggestion: 'Continuar' }),
    { action: 'disabled' },
  );
});
