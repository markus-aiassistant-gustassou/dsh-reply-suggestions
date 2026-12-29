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
import { PROJECTION_KEY, type ReplySuggestionsState, type ReplySuggestionsView } from './types.js';
/** Esquema da vista no fio: objeto com sugestões ou `null` quando não há nenhuma. */
declare const wireViewSchema: z.ZodNullable<z.ZodObject<{
    turn: z.ZodNumber;
    suggestions: z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        text: z.ZodString;
    }, z.core.$strict>>;
}, z.core.$strict>>;
/** Esquema do estado guardado pela projeção. */
declare const stateSchema: z.ZodObject<{
    inheritedEventCount: z.ZodNumber;
    offers: z.ZodBoolean;
    latest: z.ZodNullable<z.ZodObject<{
        turn: z.ZodNumber;
        suggestions: z.ZodArray<z.ZodObject<{
            label: z.ZodString;
            text: z.ZodString;
        }, z.core.$strict>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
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
/**
 * Transição pura da projeção.
 * @param state - estado anterior.
 * @param event - próximo evento confirmado da sessão.
 * @returns novo estado, ou o mesmo objeto quando nada muda.
 */
export declare function applyReplySuggestionEvent(state: ReplySuggestionsState, event: SessionEventLike): ReplySuggestionsState;
/** Definição completa registrada em `sessionProjections`. */
export declare const replySuggestionsProjection: ReplySuggestionsProjectionDefinition;
export {};
