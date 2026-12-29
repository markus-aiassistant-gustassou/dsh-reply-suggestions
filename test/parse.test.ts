/**
 * Testes do parser de sugestões.
 *
 * Cobrem o JSON com rótulo e texto, formatos alternativos e antigos, a
 * reserva em linhas, a normalização e a precedência do último bloco válido.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeSuggestions, parseSuggestions, shortLabel, suggestionsFromContent } from '../dist/parse.js';

test('parseSuggestions lê rótulo curto e texto completo do JSON', () => {
  const text = 'Pronto.\n\n```dsh-suggestions\n{"suggestions":[{"label":"Sugestão para teste","text":"Clicar numa sugestão para testar o envio"},{"label":"Detalhar","text":"Detalhar o passo 2"}]}\n```';
  assert.deepEqual(parseSuggestions(text), [
    { label: 'Sugestão para teste', text: 'Clicar numa sugestão para testar o envio' },
    { label: 'Detalhar', text: 'Detalhar o passo 2' },
  ]);
});

test('parseSuggestions aceita o formato antigo só com textos', () => {
  assert.deepEqual(
    parseSuggestions('```dsh-suggestions\n{"suggestions":["Continuar"]}\n```'),
    [{ label: 'Continuar', text: 'Continuar' }],
  );
});

test('parseSuggestions corta em três e normaliza espaços, vazias e repetidas', () => {
  const text = '```dsh-suggestions\n{"suggestions":["  a  b ","", "a b", "c", "d"]}\n```';
  assert.deepEqual(parseSuggestions(text), [
    { label: 'a b', text: 'a b' },
    { label: 'c', text: 'c' },
    { label: 'd', text: 'd' },
  ]);
});

test('parseSuggestions aceita array direto, chave options e título como rótulo', () => {
  assert.deepEqual(parseSuggestions('```dsh-suggestions\n["um","dois"]\n```'), [
    { label: 'um', text: 'um' },
    { label: 'dois', text: 'dois' },
  ]);
  assert.deepEqual(
    parseSuggestions('```dsh-suggestions\n{"options":[{"title":"Resumo","text":"Mensagem completa"}]}\n```'),
    [{ label: 'Resumo', text: 'Mensagem completa' }],
  );
});

test('parseSuggestions usa linhas simples como reserva', () => {
  const text = '```dsh-suggestions\n- Primeira\n2. Segunda\nTerceira\n```';
  assert.deepEqual(parseSuggestions(text), [
    { label: 'Primeira', text: 'Primeira' },
    { label: 'Segunda', text: 'Segunda' },
    { label: 'Terceira', text: 'Terceira' },
  ]);
});

test('parseSuggestions devolve null para JSON quebrado e para cerca de outro idioma', () => {
  assert.equal(parseSuggestions('```dsh-suggestions\n{"suggestions": [\n```'), null);
  assert.equal(parseSuggestions('```json\n{"suggestions":["um"]}\n```'), null);
});

test('parseSuggestions prefere o último bloco válido', () => {
  const text = [
    '```dsh-suggestions', '{"suggestions":["antiga"]}', '```',
    'texto',
    '```dsh-suggestions', '{"suggestions":[{"label":"Nova","text":"nova"}]}', '```',
  ].join('\n');
  assert.deepEqual(parseSuggestions(text), [{ label: 'Nova', text: 'nova' }]);
});

test('parseSuggestions lê cerca não fechada até o fim', () => {
  assert.deepEqual(parseSuggestions('```dsh-suggestions\n{"suggestions":["aberta"]}'), [
    { label: 'aberta', text: 'aberta' },
  ]);
});

test('normalizeSuggestions descarta inválidas e devolve null quando nada sobra', () => {
  assert.deepEqual(normalizeSuggestions([1, ' um ', null, { text: 'dois' }]), [
    { label: 'um', text: 'um' },
    { label: 'dois', text: 'dois' },
  ]);
  assert.equal(normalizeSuggestions([' ', 2, {}]), null);
});

test('shortLabel resume textos longos com reticências', () => {
  const label = shortLabel('Uma pergunta bem longa sobre como desligar o plugin de sugestões no DSH');
  assert.ok(label.length <= 49);
  assert.ok(label.endsWith('…'));
});

test('suggestionsFromContent lê só blocos de texto e guarda o último válido', () => {
  const content = [
    { type: 'reasoning', text: '```dsh-suggestions\n{"suggestions":["errada"]}\n```' },
    { type: 'text', text: '```dsh-suggestions\n{"suggestions":[{"label":"Certa","text":"certa"}]}\n```' },
  ];
  assert.deepEqual(suggestionsFromContent(content), [{ label: 'Certa', text: 'certa' }]);
  assert.equal(suggestionsFromContent(undefined), null);
});
