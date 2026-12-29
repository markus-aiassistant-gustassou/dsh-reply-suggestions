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
import { shortLabel } from '../parse.js';
import { planSuggestionClick } from './click.js';
import type { Translate } from './context.js';

/** Cria elementos sem JSX, com o Button nativo como componente externo. */
const h = React.createElement as unknown as (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => React.ReactNode;

/** Uma sugestão vista pelo cliente: resumo do cartão e mensagem completa. */
export interface ReplySuggestionView {
  readonly label: string;
  readonly text: string;
}

/** Valor da projeção `replySuggestions` visto pelo cliente. */
export interface ReplySuggestionsView {
  readonly turn: number;
  readonly suggestions: readonly ReplySuggestionView[];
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

/** Cartões lado a lado, como no print; em tela estreita, um por linha. */
const containerStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(168px, 100%), 1fr))',
  gap: '10px',
  marginTop: '10px',
};

/**
 * Cartão de uma sugestão: cinza escuro derivado do fundo da caixa de
 * tarefas, escurecido em direção ao preto nos dois temas.
 */
const buttonStyle: React.CSSProperties = {
  minHeight: '52px',
  padding: '12px 16px',
  borderRadius: 'var(--dsw-radius-lg)',
  backgroundColor: 'color-mix(in srgb, var(--dsw-specific-menu) 58%, #000)',
  color: 'var(--dsw-alias-label-primary)',
  textAlign: 'left',
  whiteSpace: 'normal',
  overflowWrap: 'anywhere',
};

/** Converte um item cru da projeção em sugestão com rótulo e texto. */
function suggestionViewOf(item: unknown): ReplySuggestionView | undefined {
  if (typeof item === 'string') {
    const text = item.replace(/\s+/gu, ' ').trim();
    return text === '' ? undefined : { label: shortLabel(text), text };
  }
  if (item === null || typeof item !== 'object') return undefined;
  const record = item as Record<string, unknown>;
  const text = typeof record.text === 'string' ? record.text.replace(/\s+/gu, ' ').trim() : '';
  if (text === '') return undefined;
  const label = typeof record.label === 'string' && record.label.trim() !== ''
    ? record.label.replace(/\s+/gu, ' ').trim()
    : shortLabel(text);
  return { label, text };
}

/** Valida o valor cru da projeção antes de desenhar qualquer botão. */
function normalizeView(value: unknown): ReplySuggestionsView | null {
  if (value === null || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const turn = record.turn;
  if (typeof turn !== 'number' || !Number.isInteger(turn) || turn < 0) return null;
  if (!Array.isArray(record.suggestions)) return null;
  const seen = new Set<string>();
  const suggestions: ReplySuggestionView[] = [];
  for (const item of record.suggestions) {
    const suggestion = suggestionViewOf(item);
    if (suggestion === undefined || seen.has(suggestion.text)) continue;
    seen.add(suggestion.text);
    suggestions.push(suggestion);
    if (suggestions.length >= 3) break;
  }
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
      key: suggestion.text,
      type: 'button',
      variant: 'outline',
      size: 'md',
      disabled: busy,
      title: suggestion.text,
      onClick: () => choose(suggestion.text),
      style: buttonStyle,
    }, suggestion.label)),
  );
}

/**
 * Esconde o bloco `dsh-suggestions` onde quer que o chat renderize Markdown.
 * @returns nada, para o JSON nunca aparecer na conversa.
 */
export function HiddenSuggestionBlock(): null {
  return null;
}
