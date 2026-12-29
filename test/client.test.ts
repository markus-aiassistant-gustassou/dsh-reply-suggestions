/**
 * Testes do cliente Web das sugestões de resposta.
 *
 * Usam o arnês do scaffold para carregar o bundle, conferir registros de
 * slot e renderizar o componente do rodapé com props falsas.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyClient, callbackProp, findAll, loadClient, renderComponent, type ClientComponent, type RenderedNode } from './client-harness.ts';

const primitiveNames = ['Button'];

/** Monta props do componente de sugestões para um cenário. */
function tailProps(overrides: {
  turn?: number;
  end?: unknown;
  view?: unknown;
  draft?: string;
  attachments?: readonly unknown[];
  phase?: string;
  calls?: string[];
} = {}): Record<string, unknown> {
  const calls = overrides.calls ?? [];
  const input = {
    draft: overrides.draft ?? '',
    attachmentIds: overrides.attachments ?? [],
    phase: overrides.phase ?? 'plain',
  };
  return {
    turn: {
      turn: overrides.turn ?? 3,
      end: 'end' in overrides ? overrides.end : {},
      data: {
        get: (key: string) => (key === 'turn-tail' ? { closing: { finalNode: {} } } : undefined),
      },
    },
    useProjection: (key: string) => (key === 'replySuggestions'
      ? ('view' in overrides ? overrides.view : {
        turn: 3,
        suggestions: [
          { label: 'Sugestão para teste', text: 'Clicar numa sugestão para testar o envio' },
          { label: 'Detalhar', text: 'Detalhar o passo 2' },
        ],
      })
      : undefined),
    useInput: (selector: (state: typeof input) => unknown) => selector(input),
    inputActions: {
      setDraft: (text: string) => { calls.push(`setDraft:${text}`); },
      submit: () => { calls.push('submit'); },
    },
    t: (key: string) => (key === 'groupLabel' ? 'Respostas sugeridas' : key),
  };
}

/** Carrega o cliente e devolve os componentes registrados. */
function loadRegistered(): {
  client: ReturnType<typeof loadClient>;
  tail: ClientComponent;
  hidden: ClientComponent;
  dictionaries: Record<string, Record<string, string>>;
} {
  const client = loadClient({ primitiveNames });
  const applied = applyClient(client.module);
  const tail = applied.registrations.find((item) => item.options.name === 'conversation.chat.turnTail');
  const hidden = applied.registrations.find((item) => item.options.key === 'dsh-suggestions');
  assert.ok(tail, 'slot turnTail registrado');
  assert.ok(hidden, 'cerca dsh-suggestions registrada');
  const dicts = applied.dictionaries[0]?.dicts as Record<string, Record<string, string>> | undefined;
  assert.ok(dicts, 'dicionários registrados');
  return { client, tail: tail.component, hidden: hidden.component, dictionaries: dicts };
}

/** Botões desenhados pelo componente renderizado. */
function buttons(client: ReturnType<typeof loadClient>, root: unknown): RenderedNode[] {
  return findAll(root, (node) => node.type === client.primitives.Button);
}

test('bundle registra id, serviços e os dois slots', () => {
  const client = loadClient({ primitiveNames });
  assert.equal(client.registration.id, 'dsh-reply-suggestions');
  assert.deepEqual(client.module.inject, ['slots', 'locale']);
  const applied = applyClient(client.module);
  assert.deepEqual(applied.slotInjectNames, ['conversation.chat.turnTail', 'conversation.chat.markdown.fence']);
  const tail = applied.registrations.find((item) => item.options.name === 'conversation.chat.turnTail');
  assert.equal(tail?.options.id, 'dsh-reply-suggestions');
  assert.equal(tail?.options.order, 100);
});

test('dicionários têm as mesmas chaves nos quatro idiomas', () => {
  const { dictionaries } = loadRegistered();
  const keys = Object.keys(dictionaries.en ?? {}).sort();
  for (const locale of ['pt', 'es', 'zh']) {
    assert.deepEqual(Object.keys(dictionaries[locale] ?? {}).sort(), keys, locale);
    for (const key of keys) assert.ok((dictionaries[locale]?.[key] ?? '').trim() !== '', `${locale}:${key}`);
  }
});

test('desenha um cartão por sugestão com o resumo curto visível', () => {
  const { client, tail } = loadRegistered();
  const root = renderComponent(client, tail, tailProps());
  const found = buttons(client, root);
  assert.equal(found.length, 2);
  assert.deepEqual(found.map((node) => node.children[0]), ['Sugestão para teste', 'Detalhar']);
  assert.equal(found[0]?.props.title, 'Clicar numa sugestão para testar o envio');
  assert.equal(found[0]?.props.disabled, false);
});

test('aceita a visão antiga só com textos', () => {
  const { client, tail } = loadRegistered();
  const root = renderComponent(client, tail, tailProps({
    view: { turn: 3, suggestions: ['Continuar'] },
  }));
  const found = buttons(client, root);
  assert.deepEqual(found.map((node) => node.children[0]), ['Continuar']);
});

test('não desenha em turno errado, turno aberto nem sem projeção', () => {
  const { client, tail } = loadRegistered();
  assert.equal(renderComponent(client, tail, tailProps({ turn: 4 })), null);
  assert.equal(renderComponent(client, tail, tailProps({ end: undefined })), null);
  assert.equal(renderComponent(client, tail, tailProps({ view: undefined })), null);
});

test('clique com campo vazio grava o rascunho e envia em seguida', () => {
  const { client, tail } = loadRegistered();
  const calls: string[] = [];
  const root = renderComponent(client, tail, tailProps({ calls }));
  const first = buttons(client, root)[0];
  assert.ok(first);
  callbackProp(first, 'onClick')();
  assert.deepEqual(calls, ['setDraft:Clicar numa sugestão para testar o envio', 'submit']);
});

test('clique com rascunho acrescenta sem enviar', () => {
  const { client, tail } = loadRegistered();
  const calls: string[] = [];
  const root = renderComponent(client, tail, tailProps({ calls, draft: 'Já escrevi' }));
  const first = buttons(client, root)[0];
  assert.ok(first);
  callbackProp(first, 'onClick')();
  assert.deepEqual(calls, ['setDraft:Já escrevi\n\nClicar numa sugestão para testar o envio']);
});

test('clique com anexo e campo vazio preenche sem enviar', () => {
  const { client, tail } = loadRegistered();
  const calls: string[] = [];
  const root = renderComponent(client, tail, tailProps({ calls, attachments: ['a1'] }));
  const first = buttons(client, root)[0];
  assert.ok(first);
  callbackProp(first, 'onClick')();
  assert.deepEqual(calls, ['setDraft:Clicar numa sugestão para testar o envio']);
});

test('fase ocupada desabilita os botões e o clique não age', () => {
  const { client, tail } = loadRegistered();
  const calls: string[] = [];
  const root = renderComponent(client, tail, tailProps({ calls, phase: 'sending' }));
  const found = buttons(client, root);
  assert.equal(found[0]?.props.disabled, true);
  assert.ok(found[0]);
  callbackProp(found[0], 'onClick')();
  assert.deepEqual(calls, []);
});

test('bloco escondido não renderiza nada', () => {
  const { client, hidden } = loadRegistered();
  assert.equal(renderComponent(client, hidden, {}), null);
});
