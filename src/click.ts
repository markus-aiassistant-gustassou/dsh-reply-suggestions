/**
 * Decisão pura do clique numa sugestão.
 *
 * Campo vazio e sem anexos: enviar direto como no print. Com rascunho ou
 * anexo: apenas preencher, sem apagar o que o usuário já escreveu. Fase
 * ocupada do composer: nada acontece.
 *
 * @module dsh-reply-suggestions/click
 */

/** Entrada da decisão de clique. */
export interface SuggestionClickInput {
  /** Texto atual do rascunho. */
  readonly draft: string;
  /** Quantidade de anexos já escolhidos no rascunho. */
  readonly attachmentCount: number;
  /** Fase do composer (`plain` quando livre para editar e enviar). */
  readonly phase: string;
  /** Sugestão clicada. */
  readonly suggestion: string;
}

/** Resultado da decisão de clique. */
export type SuggestionClickPlan =
  | { readonly action: 'send'; readonly draft: string }
  | { readonly action: 'fill'; readonly draft: string }
  | { readonly action: 'disabled' };

/**
 * Decide o que o clique faz com o rascunho.
 * @param input - rascunho, anexos, fase e sugestão clicada.
 * @returns envio direto, preenchimento ou ação desabilitada.
 */
export function planSuggestionClick(input: SuggestionClickInput): SuggestionClickPlan {
  if (input.phase !== 'plain') return { action: 'disabled' };
  const suggestion = input.suggestion.trim();
  if (suggestion === '') return { action: 'disabled' };
  const draft = input.draft;
  if (draft.trim() === '') {
    return input.attachmentCount === 0
      ? { action: 'send', draft: suggestion }
      : { action: 'fill', draft: suggestion };
  }
  return { action: 'fill', draft: `${draft.replace(/\s+$/u, '')}\n\n${suggestion}` };
}
