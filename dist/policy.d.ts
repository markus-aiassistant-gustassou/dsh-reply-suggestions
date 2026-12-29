/**
 * Instrução fixa de sugestões e a decisão de quando aplicá-la.
 *
 * A seção do prompt só entra para o agente principal: subagentes não têm
 * chat com botões e só gastariam tokens.
 *
 * @module dsh-reply-suggestions/policy
 */
/** Nome da seção no prompt, estável entre recargas do plugin. */
export declare const SECTION_NAME = "reply-suggestions:policy";
/** Ordem da seção: depois das referências a arquivos, antes do sufixo de persona. */
export declare const SECTION_ORDER = 9500;
/** Aviso enviado quando a instrução deixa de valer. */
export declare const SECTION_RETIREMENT = "Reply suggestion instructions no longer apply.";
/** Texto exato que vai ao prompt dos agentes principais. */
export declare const SECTION_TEXT: string;
/** Contexto mínimo de montagem usado para decidir a aplicação da seção. */
export interface AssembleContextLike {
    readonly agent?: {
        readonly session?: {
            readonly header?: {
                readonly origin?: unknown;
            };
        };
    } | undefined;
}
/**
 * Texto da seção para um contexto de montagem.
 * @param context - contexto da montagem do prompt.
 * @returns a instrução para o agente principal; texto vazio nos demais casos.
 */
export declare function sectionTextFor(context: AssembleContextLike | undefined): string;
