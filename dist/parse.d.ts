/**
 * Extração e normalização das sugestões a partir do texto da resposta.
 *
 * O modelo escreve um bloco cercado no fim da resposta. Aceitamos o JSON
 * combinado (`{"suggestions":[...]}`), um array JSON direto, a chave
 * `options` e, como reserva, uma lista simples de linhas. O último bloco
 * válido da resposta vence.
 *
 * @module dsh-reply-suggestions/parse
 */
/** Máximo de sugestões mostradas por resposta. */
export declare const MAX_SUGGESTIONS = 3;
/**
 * Conteúdos das cercas `dsh-suggestions` de um texto, em ordem.
 * Blocos em citação ou indentados com 4+ espaços não são lidos; cerca não
 * fechada vai até o fim do texto.
 * @param text - texto da resposta.
 * @returns conteúdos das cercas encontradas.
 */
export declare function suggestionFences(text: string): string[];
/**
 * Normaliza candidatas a sugestão: só textos, espaços colapsados, sem
 * vazias nem repetidas, no máximo três.
 * @param values - valores candidatos.
 * @returns lista normalizada, ou `null` quando nada sobra.
 */
export declare function normalizeSuggestions(values: readonly unknown[]): string[] | null;
/**
 * Sugestões de um texto de resposta: o último bloco válido vence.
 * @param text - texto completo da resposta.
 * @returns de uma a três sugestões, ou `null`.
 */
export declare function parseSuggestions(text: string): string[] | null;
/**
 * Sugestões dos blocos de texto de uma mensagem do assistente.
 * @param content - blocos de conteúdo da mensagem.
 * @returns sugestões do último bloco válido, ou `null`.
 */
export declare function suggestionsFromContent(content: unknown): string[] | null;
