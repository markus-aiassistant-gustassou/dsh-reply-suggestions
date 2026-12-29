/**
 * Decisão pura do clique numa sugestão.
 *
 * Campo vazio e sem anexos: enviar direto como no print. Com rascunho ou
 * anexo: apenas preencher, sem apagar o que o usuário já escreveu. Fase
 * ocupada do composer: nada acontece.
 *
 * @module dsh-reply-suggestions/click
 */
/**
 * Decide o que o clique faz com o rascunho.
 * @param input - rascunho, anexos, fase e sugestão clicada.
 * @returns envio direto, preenchimento ou ação desabilitada.
 */
export function planSuggestionClick(input) {
    if (input.phase !== 'plain')
        return { action: 'disabled' };
    const suggestion = input.suggestion.trim();
    if (suggestion === '')
        return { action: 'disabled' };
    const draft = input.draft;
    if (draft.trim() === '') {
        return input.attachmentCount === 0
            ? { action: 'send', draft: suggestion }
            : { action: 'fill', draft: suggestion };
    }
    return { action: 'fill', draft: `${draft.replace(/\s+$/u, '')}\n\n${suggestion}` };
}
