/**
 * Testes da instrução fixa do prompt.
 *
 * O agente principal recebe o texto completo; subagente e contexto sem
 * agente não recebem nada.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SECTION_TEXT, sectionTextFor } from '../dist/policy.js';

test('agente principal recebe a instrução com a cerca dsh-suggestions', () => {
  const text = sectionTextFor({ agent: { session: { header: {} } } });
  assert.equal(text, SECTION_TEXT);
  assert.ok(text.includes('dsh-suggestions'));
  assert.ok(text.includes('1 to 3 suggestions'));
  assert.ok(text.includes('{"label":"...","text":"..."}'));
  assert.ok(text.includes('short summary'));
});

test('subagente não recebe a instrução', () => {
  assert.equal(sectionTextFor({ agent: { session: { header: { origin: 'subagent' } } } }), '');
});

test('contexto sem agente não recebe a instrução', () => {
  assert.equal(sectionTextFor({}), '');
  assert.equal(sectionTextFor(undefined), '');
});
