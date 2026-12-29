/**
 * Entrada do cliente do plugin de sugestões de resposta.
 *
 * Registra os dicionários e os dois slots: os botões no rodapé do turno e a
 * cerca escondida das respostas. O empacotador envolve este módulo na
 * registration `__ModuleLoader__` do DSH.
 *
 * @module dsh-reply-suggestions/client/entry
 */

import type { ClientContext } from './context.js';
import { HiddenSuggestionBlock, ReplySuggestionsTail } from './chips.js';
import { planSuggestionClick } from './click.js';
import { dictionaries } from './locales.js';
import { SUGGESTION_FENCE } from '../types.js';

const NS = 'replySuggestions';

/** Serviços do cliente necessários para registrar os slots. */
export const inject = ['slots', 'locale'];

/**
 * Registra dicionários, botões de sugestão e a cerca escondida.
 * @param ctx - contexto do cliente.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect?.(() => ctx.locale.register(NS, dictionaries), 'reply-suggestions: dicionários');
  ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
    name: 'conversation.chat.turnTail',
    id: 'dsh-reply-suggestions',
    order: 100,
    locale: NS,
  }, ReplySuggestionsTail));
  ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
    name: 'conversation.chat.markdown.fence',
    key: SUGGESTION_FENCE,
    id: 'dsh-reply-suggestions/block',
  }, HiddenSuggestionBlock));
}

/** Dicionários dos quatro idiomas, para conferência de paridade. */
export { dictionaries };

/** Nenhum campo editável pelo usuário nesta versão. */
export const FIELDS: readonly never[] = [];

/** Componentes e regras lidos pelos testes do cliente. */
export const helpers = {
  dictionaries,
  FIELDS,
  planSuggestionClick,
  ReplySuggestionsTail,
  HiddenSuggestionBlock,
};
