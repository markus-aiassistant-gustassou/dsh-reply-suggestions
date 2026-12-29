/**
 * Tipos e constantes compartilhados das sugestões de resposta.
 *
 * O bloco escondido usa a cerca `dsh-suggestions`; a projeção guarda só a
 * última resposta concluída e a visão enviada ao navegador.
 *
 * @module dsh-reply-suggestions/types
 */
/** Idioma da cerca que carrega as sugestões no fim da resposta. */
export declare const SUGGESTION_FENCE = "dsh-suggestions";
/** Chave da projeção de sessão das sugestões. */
export declare const PROJECTION_KEY = "replySuggestions";
/** Uma sugestão: o resumo curto do botão e a mensagem completa enviada. */
export interface ReplySuggestion {
    /** Resumo curto mostrado no cartão, no idioma da conversa. */
    readonly label: string;
    /** Mensagem completa que o clique coloca no composer. */
    readonly text: string;
}
/** Valor da projeção: sugestões da última resposta concluída. */
export interface ReplySuggestionsView {
    /** Turno da resposta que gerou as sugestões. */
    readonly turn: number;
    /** De uma a três sugestões, na ordem em que o modelo as escreveu. */
    readonly suggestions: readonly ReplySuggestion[];
}
/** Estado guardado pela projeção para cada sessão. */
export interface ReplySuggestionsState {
    /** Prefixo herdado por ramificação; eventos antes dele são ignorados. */
    readonly inheritedEventCount: number;
    /** Falso em sessões de subagente, que não têm chat com botões. */
    readonly offers: boolean;
    /** Sugestões da última resposta concluída, ou `null`. */
    readonly latest: ReplySuggestionsView | null;
}
