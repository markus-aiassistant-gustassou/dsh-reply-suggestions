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

import { SUGGESTION_FENCE, type ReplySuggestion } from './types.js';

/** Máximo de sugestões mostradas por resposta. */
export const MAX_SUGGESTIONS = 3;

/** Abertura de cerca: até 3 espaços, marcador de item opcional, três ou mais ` ou ~. */
const OPENING = /^( {0,3})((?:[-+*]|\d{1,9}[.)]) {1,4})?(`{3,}|~{3,})(.*)$/u;

/** Uma cerca aberta durante a leitura. */
interface OpenFence {
  readonly closing: RegExp;
  readonly outdent: RegExp;
  readonly content: string[] | undefined;
}

/** Primeira palavra da info string, em minúsculas, como o chat despacha cercas. */
function languageOf(info: string): string {
  return info.trim().replace(/[^\w-][\s\S]*$/u, '').toLowerCase();
}

/** A cerca que uma linha abre, ou `undefined` quando a linha não abre nenhuma. */
function opened(line: string): OpenFence | undefined {
  const opening = OPENING.exec(line);
  if (opening === null) return undefined;
  const indent = String(opening[1]);
  const item: string | undefined = opening[2];
  const marker = String(opening[3]);
  const info = String(opening[4]);
  if (marker.startsWith('`') && info.includes('`')) return undefined;
  const width = indent.length + (item?.length ?? 0);
  const closingIndent = (item === undefined ? 0 : width) + 3;
  return {
    closing: new RegExp(`^ {0,${String(closingIndent)}}${marker.charAt(0)}{${String(marker.length)},}[ \\t]*$`, 'u'),
    outdent: new RegExp(`^ {0,${String(width)}}`, 'u'),
    content: languageOf(info) === SUGGESTION_FENCE ? [] : undefined,
  };
}

/**
 * Conteúdos das cercas `dsh-suggestions` de um texto, em ordem.
 * Blocos em citação ou indentados com 4+ espaços não são lidos; cerca não
 * fechada vai até o fim do texto.
 * @param text - texto da resposta.
 * @returns conteúdos das cercas encontradas.
 */
export function suggestionFences(text: string): string[] {
  const found: string[] = [];
  let fence: OpenFence | undefined;
  for (const line of text.split(/\r?\n/u)) {
    if (fence === undefined) {
      fence = opened(line);
    } else if (fence.closing.test(line)) {
      if (fence.content !== undefined) found.push(fence.content.join('\n'));
      fence = undefined;
    } else {
      fence.content?.push(line.replace(fence.outdent, ''));
    }
  }
  if (fence?.content !== undefined) found.push(fence.content.join('\n'));
  return found;
}

/** Limite aproximado do resumo quando o modelo não fornece um rótulo. */
const LABEL_LIMIT = 48;

/** Colapsa espaços de um texto qualquer. */
function cleanText(value: string): string {
  return value.replace(/\s+/gu, ' ').trim();
}

/** Texto do campo, quando é string não vazia já limpa. */
function fieldText(value: unknown): string | undefined {
  return typeof value === 'string' && cleanText(value) !== '' ? cleanText(value) : undefined;
}

/**
 * Resumo curto derivado de um texto completo, usado quando o modelo não
 * fornece um rótulo próprio.
 * @param text - mensagem completa da sugestão.
 * @returns resumo curto, com reticências quando corta.
 */
export function shortLabel(text: string): string {
  const cleaned = cleanText(text);
  if (cleaned.length <= LABEL_LIMIT) return cleaned;
  const cut = cleaned.slice(0, LABEL_LIMIT);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > 12 ? cut.slice(0, lastSpace) : cut.trimEnd();
  return `${base.trimEnd()}…`;
}

/** Converte um valor candidato em sugestão com rótulo e texto completo. */
function suggestionOfValue(value: unknown): ReplySuggestion | undefined {
  if (typeof value === 'string') {
    const text = cleanText(value);
    return text === '' ? undefined : { label: shortLabel(text), text };
  }
  if (value === null || typeof value !== 'object') return undefined;
  const record = value as Record<string, unknown>;
  const text = fieldText(record.text) ?? fieldText(record.message) ?? fieldText(record.suggestion);
  if (text === undefined) return undefined;
  const label = fieldText(record.label) ?? fieldText(record.title) ?? fieldText(record.summary) ?? shortLabel(text);
  return { label, text };
}

/**
 * Normaliza candidatas a sugestão: texto e resumo limpos, sem vazias nem
 * repetidas pelo texto completo, no máximo três.
 * @param values - valores candidatos, textos ou objetos com rótulo e texto.
 * @returns lista normalizada, ou `null` quando nada sobra.
 */
export function normalizeSuggestions(values: readonly unknown[]): ReplySuggestion[] | null {
  const seen = new Set<string>();
  const result: ReplySuggestion[] = [];
  for (const value of values) {
    const suggestion = suggestionOfValue(value);
    if (suggestion === undefined || seen.has(suggestion.text)) continue;
    seen.add(suggestion.text);
    result.push(suggestion);
    if (result.length >= MAX_SUGGESTIONS) break;
  }
  return result.length > 0 ? result : null;
}

/** Extrai candidatas de um JSON já interpretado; `undefined` quando o formato não serve. */
function candidatesOf(parsed: unknown): readonly unknown[] | undefined {
  if (Array.isArray(parsed)) return parsed;
  if (parsed === null || typeof parsed !== 'object') return undefined;
  const record = parsed as Record<string, unknown>;
  if (Array.isArray(record.suggestions)) return record.suggestions;
  if (Array.isArray(record.options)) return record.options;
  return undefined;
}

/** Reserva em texto simples: uma sugestão por linha, sem marcador de lista. */
function plainLines(content: string): ReplySuggestion[] | null {
  const lines: string[] = [];
  for (const raw of content.split(/\r?\n/u)) {
    const cleaned = raw
      .replace(/^\s*(?:[-*•]|\d{1,9}[.)])\s+/u, '')
      .replace(/^["“](.*)["”]$/u, '$1')
      .trim();
    if (cleaned !== '') lines.push(cleaned);
  }
  return normalizeSuggestions(lines);
}

/** Converte o conteúdo de uma cerca em sugestões, ou `null` quando inválido. */
function suggestionsOfBlock(content: string): ReplySuggestion[] | null {
  const trimmed = content.trim();
  if (trimmed === '') return null;
  const looksJson = trimmed.startsWith('{') || trimmed.startsWith('[');
  try {
    const candidates = candidatesOf(JSON.parse(trimmed) as unknown);
    if (candidates !== undefined) return normalizeSuggestions(candidates);
    return looksJson ? null : plainLines(content);
  } catch {
    return looksJson ? null : plainLines(content);
  }
}

/**
 * Sugestões de um texto de resposta: o último bloco válido vence.
 * @param text - texto completo da resposta.
 * @returns de uma a três sugestões, ou `null`.
 */
export function parseSuggestions(text: string): ReplySuggestion[] | null {
  const blocks = suggestionFences(text);
  for (let index = blocks.length - 1; index >= 0; index -= 1) {
    const found = suggestionsOfBlock(String(blocks[index]));
    if (found !== null) return found;
  }
  return null;
}

/**
 * Sugestões dos blocos de texto de uma mensagem do assistente.
 * @param content - blocos de conteúdo da mensagem.
 * @returns sugestões do último bloco válido, ou `null`.
 */
export function suggestionsFromContent(content: unknown): ReplySuggestion[] | null {
  if (!Array.isArray(content)) return null;
  let found: ReplySuggestion[] | null = null;
  for (const block of content as readonly unknown[]) {
    if (block === null || typeof block !== 'object') continue;
    const record = block as Record<string, unknown>;
    if (record.type !== 'text' || typeof record.text !== 'string') continue;
    const parsed = parseSuggestions(record.text);
    if (parsed !== null) found = parsed;
  }
  return found;
}
