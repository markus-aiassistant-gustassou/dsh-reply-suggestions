/**
 * Botões de sugestão no rodapé da última resposta concluída.
 *
 * O componente lê a projeção `replySuggestions` e o estado do composer
 * pelas props padrão do slot de sessão, desenha um botão por sugestão e,
 * no clique, usa `setDraft` e `submit` conforme `planSuggestionClick`.
 *
 * @module dsh-reply-suggestions/client/chips
 */

import * as React from 'react';
import { Button } from '@deepseek-ai/dsh-client-ui-primitives/client';
import { planSuggestionClick } from './click.js';
import type { Translate } from './context.js';

/** Cria elementos sem JSX, com o Button nativo como componente externo. */
const h = React.createElement as unknown as (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => React.ReactNode;

/** Valor da projeção `replySuggestions` visto pelo cliente. */
export interface ReplySuggestionsView {
  readonly turn: number;
  readonly suggestions: readonly string[];
}

/** Localização do turno exposta pelo slot `conversation.chat.turnTail`. */
export interface TurnLocationLike {
  readonly turn: number;
  readonly end?: unknown;
  readonly data?: {
    get(key: string): unknown;
  };
}

/** Estado do composer exposto por `useInput`. */
export interface ComposerInputState {
  readonly draft: string;
  readonly attachmentIds: readonly unknown[];
  readonly phase: string;
}

/** Ações públicas do composer expostas ao slot de sessão. */
export interface SuggestionInputActions {
  setDraft(text: string): void;
  submit(): void;
}

/** Hook de leitura do estado do composer. */
export type UseComposerInput = <T>(selector: (state: ComposerInputState) => T) => T;

/** Props do componente de sugestões. */
export interface ReplySuggestionsTailProps {
  readonly turn: TurnLocationLike;
  readonly useProjection: (key: string) => unknown;
  readonly useInput: UseComposerInput;
  readonly inputActions?: SuggestionInputActions;
  readonly t: Translate;
}

/** Linha de botões das sugestões. */
const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
  marginTop: '8px',
};

/** Botão de uma sugestão, com alvo de toque confortável em telas estreitas. */
const buttonStyle: React.CSSProperties = {
  flex: '1 1 220px',
  minHeight: '44px',
  textAlign: 'left',
  whiteSpace: 'normal',
  overflowWrap: 'anywhere',
};

/** Valida o valor cru da projeção antes de desenhar qualquer botão. */
function normalizeView(value: unknown): ReplySuggestionsView | null {
  if (value === null || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const turn = record.turn;
  if (typeof turn !== 'number' || !Number.isInteger(turn) || turn < 0) return null;
  if (!Array.isArray(record.suggestions)) return null;
  const suggestions = record.suggestions
    .filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    .slice(0, 3);
  return suggestions.length > 0 ? { turn, suggestions } : null;
}

/** Lê o fechamento do turno dos dados publicados pelo chat. */
function hasClosingAssistant(turn: TurnLocationLike): boolean {
  const data = turn.data?.get('turn-tail') as { closing?: unknown } | undefined;
  return data?.closing !== null && data?.closing !== undefined;
}

/**
 * Botões de sugestão da última resposta concluída.
 * @returns o grupo de botões, ou `null` fora da última resposta concluída.
 */
export function ReplySuggestionsTail(props: ReplySuggestionsTailProps): React.ReactNode {
  const view = normalizeView(props.useProjection('replySuggestions'));
  const turn = props.turn;
  if (
    view === null
    || turn.turn !== view.turn
    || turn.end === undefined
    || turn.end === null
    || !hasClosingAssistant(turn)
  ) {
    return null;
  }
  const input = props.useInput((state) => state);
  const busy = input.phase !== 'plain';
  /** Aplica a decisão do clique no composer da sessão. */
  const choose = (suggestion: string): void => {
    const plan = planSuggestionClick({
      draft: input.draft,
      attachmentCount: input.attachmentIds.length,
      phase: input.phase,
      suggestion,
    });
    if (plan.action === 'disabled' || props.inputActions === undefined) return;
    props.inputActions.setDraft(plan.draft);
    if (plan.action === 'send') props.inputActions.submit();
  };
  return h(
    'div',
    {
      role: 'group',
      'aria-label': props.t('groupLabel'),
      'data-reply-suggestions': String(view.turn),
      style: containerStyle,
    },
    ...view.suggestions.map((suggestion) => h(Button, {
      key: suggestion,
      type: 'button',
      variant: 'outline',
      size: 'md',
      disabled: busy,
      onClick: () => choose(suggestion),
      style: buttonStyle,
    }, suggestion)),
  );
}

/**
 * Esconde o bloco `dsh-suggestions` onde quer que o chat renderize Markdown.
 * @returns nada, para o JSON nunca aparecer na conversa.
 */
export function HiddenSuggestionBlock(): null {
  return null;
}
