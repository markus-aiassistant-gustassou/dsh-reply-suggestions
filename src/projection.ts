/**
 * Projeção `replySuggestions`: sugestões da última resposta concluída.
 *
 * Dobra eventos do histórico da sessão. Uma mensagem final com bloco válido
 * grava `{ turn, suggestions }`; mensagem do usuário, novo turno e fim de
 * turno sem conclusão limpam. Eventos herdados por ramificação e sessões
 * de subagente nunca oferecem sugestões.
 *
 * @module dsh-reply-suggestions/projection
 */

import { z } from 'zod';
import { suggestionsFromContent } from './parse.js';
import { PROJECTION_KEY, type ReplySuggestionsState, type ReplySuggestionsView } from './types.js';

/** Esquema da visão enviada ao navegador. */
const viewSchema = z.object({
  turn: z.number().int().nonnegative(),
  suggestions: z.array(z.object({
    label: z.string().trim().min(1),
    text: z.string().trim().min(1),
  }).strict()).min(1).max(3),
}).strict();

/** Esquema da vista no fio: objeto com sugestões ou `null` quando não há nenhuma. */
const wireViewSchema = viewSchema.nullable();

/** Esquema do estado guardado pela projeção. */
const stateSchema = z.object({
  inheritedEventCount: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  offers: z.boolean(),
  latest: viewSchema.nullable(),
}).strict();

/** Cabeçalho mínimo da sessão usado na inicialização. */
export interface SessionHeaderLike {
  readonly origin?: unknown;
}

/** Evento mínimo consumido pela dobra. */
export interface SessionEventLike {
  readonly seq: number;
  readonly type: string;
  readonly data?: unknown;
}

/** Definição estrutural da unidade de projeção registrada no host. */
export interface ReplySuggestionsProjectionDefinition {
  readonly key: typeof PROJECTION_KEY;
  readonly stateVersion: number;
  readonly stateSchema: typeof stateSchema;
  init(header: SessionHeaderLike, inheritedEventCount: number): ReplySuggestionsState;
  apply(state: ReplySuggestionsState, event: SessionEventLike): ReplySuggestionsState;
  readonly wire: {
    readonly viewSchema: typeof wireViewSchema;
    view(state: ReplySuggestionsState): ReplySuggestionsView | null;
    readonly summary: false;
  };
}

/** Lê um registro dos dados do evento, ou `undefined`. */
function recordOf(data: unknown): Record<string, unknown> | undefined {
  return data !== null && typeof data === 'object' ? (data as Record<string, unknown>) : undefined;
}

/** Limpa as sugestões atuais; estado já limpo volta igual, sem republicar. */
function cleared(state: ReplySuggestionsState): ReplySuggestionsState {
  return state.latest === null ? state : { ...state, latest: null };
}

/**
 * Transição pura da projeção.
 * @param state - estado anterior.
 * @param event - próximo evento confirmado da sessão.
 * @returns novo estado, ou o mesmo objeto quando nada muda.
 */
export function applyReplySuggestionEvent(
  state: ReplySuggestionsState,
  event: SessionEventLike,
): ReplySuggestionsState {
  if (typeof event.seq === 'number' && event.seq < state.inheritedEventCount) return state;
  const data = recordOf(event.data);
  switch (event.type) {
    case 'assistant/message': {
      if (data === undefined) return cleared(state);
      if (data.interrupted === true) return cleared(state);
      if (!state.offers) return state;
      const turn = data.turn;
      if (typeof turn !== 'number' || !Number.isInteger(turn) || turn < 0) return state;
      const suggestions = suggestionsFromContent(data.message !== null && typeof data.message === 'object'
        ? (data.message as Record<string, unknown>).content
        : undefined);
      if (suggestions !== null) return { ...state, latest: { turn, suggestions } };
      return state.latest?.turn === turn ? cleared(state) : state;
    }
    case 'user/message':
    case 'turn/start':
      return cleared(state);
    case 'turn/end': {
      const reason = recordOf(data?.reason);
      return reason?.kind === 'completed' ? state : cleared(state);
    }
    default:
      return state;
  }
}

/** Definição completa registrada em `sessionProjections`. */
export const replySuggestionsProjection: ReplySuggestionsProjectionDefinition = {
  key: PROJECTION_KEY,
  stateVersion: 2,
  stateSchema,
  init: (header, inheritedEventCount) => ({
    inheritedEventCount: Number(inheritedEventCount),
    offers: header?.origin !== 'subagent',
    latest: null,
  }),
  apply: applyReplySuggestionEvent,
  wire: {
    viewSchema: wireViewSchema,
    view: (state) => state.latest,
    summary: false,
  },
};
