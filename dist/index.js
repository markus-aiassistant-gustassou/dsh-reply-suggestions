/**
 * Sugestões de próxima mensagem como botões abaixo da última resposta.
 *
 * O plugin do host registra a projeção `replySuggestions` e a seção fixa do
 * prompt que pede o bloco escondido `dsh-suggestions` no fim das respostas
 * finais dos agentes principais. A parte visual fica no cliente Web.
 *
 * @module dsh-reply-suggestions
 */
import { Config } from './config.js';
import { SECTION_NAME, SECTION_ORDER, SECTION_RETIREMENT, sectionTextFor } from './policy.js';
import { replySuggestionsProjection } from './projection.js';
export { Config };
export { SECTION_NAME, SECTION_ORDER, SECTION_RETIREMENT, SECTION_TEXT, sectionTextFor } from './policy.js';
export { replySuggestionsProjection, applyReplySuggestionEvent } from './projection.js';
export { parseSuggestions, suggestionsFromContent, normalizeSuggestions, shortLabel, MAX_SUGGESTIONS } from './parse.js';
export { PROJECTION_KEY, SUGGESTION_FENCE } from './types.js';
/** Nome estável do plugin no cordis. */
export const name = 'reply-suggestions';
/** Serviços necessários para montar o prompt e projetar o estado por sessão. */
export const inject = ['systemPrompt', 'sessionProjections'];
/**
 * Registra a projeção das sugestões e a instrução fixa do prompt.
 * @param ctx - contexto Cordis do plugin.
 */
export async function apply(ctx) {
    await ctx.sessionProjections.register(replySuggestionsProjection);
    ctx.systemPrompt.section({
        name: SECTION_NAME,
        order: SECTION_ORDER,
        retirement: SECTION_RETIREMENT,
        text: (context) => sectionTextFor(context),
    });
}
