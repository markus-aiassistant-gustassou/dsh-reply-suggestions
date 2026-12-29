/**
 * Testes do parser de sugestões.
 *
 * Cobrem o JSON combinado, formatos alternativos, a reserva em linhas, a
 * normalização e a precedência do último bloco válido.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeSuggestions, parseSuggestions, suggestionsFromContent } from '../dist/parse.js';

test('parseSuggestions lê o bloco JSON no fim da resposta', () => {
  const text = 'Pronto.\n\n```dsh-suggestions\n{"suggestions":["Continuar","Detalhar o passo 2"]}\n```';
  assert.deepEqual(parseSuggestions(text), ['Continuar', 'Detalhar o passo 2']);
});

test('parseSuggestions aceita uma única opção', () => {
  assert.deepEqual(parseSuggestions('```dsh-suggestions\n{"suggestions":["Só esta"]}\n```'), ['Só esta']);
});

test('parseSuggestions corta em três e normaliza espaços, vazias e repetidas', () => {
  const text = '```dsh-suggestions\n{"suggestions":["  a  b ","", "a b", "c", "d"]}\n```';
  assert.deepEqual(parseSuggestions(text), ['a b', 'c', 'd']);
});

test('parseSuggestions aceita array direto e chave options', () => {
  assert.deepEqual(parseSuggestions('```dsh-suggestions\n["um","dois"]\n```'), ['um', 'dois']);
  assert.deepEqual(parseSuggestions('```dsh-suggestions\n{"options":["um"]}\n```'), ['um']);
});

test('parseSuggestions usa linhas simples como reserva', () => {
  const text = '```dsh-suggestions\n- Primeira\n2. Segunda\nTerceira\n```';
  assert.deepEqual(parseSuggestions(text), ['Primeira', 'Segunda', 'Terceira']);
});

test('parseSuggestions devolve null para JSON quebrado e para cerca de outro idioma', () => {
  assert.equal(parseSuggestions('```dsh-suggestions\n{"suggestions": [\n```'), null);
  assert.equal(parseSuggestions('```json\n{"suggestions":["um"]}\n```'), null);
});

test('parseSuggestions prefere o último bloco válido', () => {
  const text = [
    '```dsh-suggestions', '{"suggestions":["antiga"]}', '```',
    'texto',
    '```dsh-suggestions', '{"suggestions":["nova","mais nova"]}', '```',
  ].join('\n');
  assert.deepEqual(parseSuggestions(text), ['nova', 'mais nova']);
});

test('parseSuggestions lê cerca não fechada até o fim', () => {
  assert.deepEqual(parseSuggestions('```dsh-suggestions\n{"suggestions":["aberta"]}'), ['aberta']);
});

test('normalizeSuggestions descarta não textos e devolve null quando nada sobra', () => {
  assert.deepEqual(normalizeSuggestions([1, ' um ', null, 'dois']), ['um', 'dois']);
  assert.equal(normalizeSuggestions([' ', 2]), null);
});

test('suggestionsFromContent lê só blocos de texto e guarda o último válido', () => {
  const content = [
    { type: 'reasoning', text: '```dsh-suggestions\n{"suggestions":["errada"]}\n```' },
    { type: 'text', text: '```dsh-suggestions\n{"suggestions":["certa"]}\n```' },
  ];
  assert.deepEqual(suggestionsFromContent(content), ['certa']);
  assert.equal(suggestionsFromContent(undefined), null);
});
