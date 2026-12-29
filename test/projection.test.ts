/**
 * Testes da dobra da projeção `replySuggestions`.
 *
 * Eventos sintéticos cobrem criação, limpeza, fim de turno, sessão de
 * subagente, prefixo herdado e identidade de referência em eventos alheios.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { replySuggestionsProjection, type SessionEventLike } from '../dist/projection.js';
import type { ReplySuggestionsState } from '../dist/types.js';

const init = replySuggestionsProjection.init;
const apply = replySuggestionsProjection.apply;

/** Monta um evento com seq e tipo. */
function event(seq: number, type: string, data: unknown): SessionEventLike {
  return { seq, type, data };
}

/** Mensagem final com bloco válido de sugestões. */
function finalMessage(seq: number, turn: number): SessionEventLike {
  return event(seq, 'assistant/message', {
    turn,
    step: 0,
    message: {
      content: [{ type: 'text', text: 'Resposta.\n\n```dsh-suggestions\n{"suggestions":[{"label":"Continuar","text":"Continuar de onde parou"}]}\n```' }],
    },
  });
}

/** Mensagem final sem bloco de sugestões. */
function bareMessage(seq: number, turn: number): SessionEventLike {
  return event(seq, 'assistant/message', {
    turn,
    step: 1,
    message: { content: [{ type: 'text', text: 'Resposta sem sugestões.' }] },
  });
}

test('mensagem final com bloco grava as sugestões do turno', () => {
  const state = apply(init({}, 0), finalMessage(1, 3));
  assert.deepEqual(state.latest, {
    turn: 3,
    suggestions: [{ label: 'Continuar', text: 'Continuar de onde parou' }],
  });
  assert.equal(replySuggestionsProjection.wire.view(state), state.latest);
});

test('mensagem seguinte sem bloco limpa o próprio turno', () => {
  const state = apply(init({}, 0), finalMessage(1, 3));
  assert.equal(apply(state, bareMessage(2, 3)).latest, null);
});

test('turn/start e user/message limpam as sugestões', () => {
  const state = apply(init({}, 0), finalMessage(1, 3));
  assert.equal(apply(state, event(2, 'turn/start', { turn: 4 })).latest, null);
  assert.equal(apply(state, event(2, 'user/message', {})).latest, null);
});

test('turn/end completed mantém e os demais motivos limpam', () => {
  const state = apply(init({}, 0), finalMessage(1, 3));
  assert.equal(apply(state, event(5, 'turn/end', { turn: 3, reason: { kind: 'completed' } })), state);
  assert.equal(apply(state, event(5, 'turn/end', { turn: 3, reason: { kind: 'error' } })).latest, null);
  assert.equal(apply(state, event(5, 'turn/end', { turn: 3, reason: { kind: 'aborted' } })).latest, null);
});

test('mensagem interrompida limpa as sugestões', () => {
  const state = apply(init({}, 0), finalMessage(1, 3));
  const interrupted = event(2, 'assistant/message', {
    turn: 3,
    interrupted: true,
    message: { content: [{ type: 'text', text: '```dsh-suggestions\n{"suggestions":[{"label":"X","text":"x"}]}\n```' }] },
  });
  assert.equal(apply(state, interrupted).latest, null);
});

test('sessão de subagente nunca oferece sugestões', () => {
  const state = apply(init({ origin: 'subagent' }, 0), finalMessage(1, 3));
  assert.equal(state.latest, null);
});

test('eventos herdados por ramificação são ignorados', () => {
  const state = apply(init({}, 10), finalMessage(9, 3));
  assert.equal(state.latest, null);
});

test('evento sem relação devolve o mesmo estado', () => {
  const state: ReplySuggestionsState = init({}, 0);
  assert.equal(apply(state, event(1, 'step/start', { turn: 1, step: 0 })), state);
  assert.equal(apply(state, event(1, 'turn/start', { turn: 2 })), state);
});

test('schemas validam estado e visão gerados', () => {
  const projected = apply(init({}, 0), finalMessage(1, 3));
  assert.equal(replySuggestionsProjection.stateSchema.safeParse(projected).success, true);
  assert.equal(replySuggestionsProjection.wire.viewSchema.safeParse(projected.latest).success, true);
});

test('parse direto da vista aceita null inicial e após cada limpeza', () => {
  const parseView = (candidate: ReplySuggestionsState): unknown =>
    replySuggestionsProjection.wire.viewSchema.parse(replySuggestionsProjection.wire.view(candidate));
  const withSuggestions = apply(init({}, 0), finalMessage(1, 3));
  const interrupted = apply(withSuggestions, event(2, 'assistant/message', {
    turn: 3,
    interrupted: true,
    message: { content: [{ type: 'text', text: 'Resposta interrompida.' }] },
  }));
  const clearedStates: ReplySuggestionsState[] = [
    init({}, 0),
    apply(withSuggestions, event(2, 'turn/start', { turn: 4 })),
    apply(withSuggestions, event(2, 'user/message', {})),
    apply(withSuggestions, bareMessage(2, 3)),
    apply(withSuggestions, event(5, 'turn/end', { turn: 3, reason: { kind: 'error' } })),
    apply(withSuggestions, event(5, 'turn/end', { turn: 3, reason: { kind: 'aborted' } })),
    interrupted,
    apply(init({ origin: 'subagent' }, 0), finalMessage(1, 3)),
  ];
  for (const candidate of clearedStates) {
    assert.equal(candidate.latest, null);
    assert.equal(parseView(candidate), null);
  }
  assert.deepEqual(parseView(withSuggestions), {
    turn: 3,
    suggestions: [{ label: 'Continuar', text: 'Continuar de onde parou' }],
  });
});
