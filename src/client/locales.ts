/**
 * Dicionários do cliente em inglês, português, espanhol e chinês.
 *
 * Cada chave aparece nos quatro idiomas; o teste de paridade confere isso.
 *
 * @module dsh-reply-suggestions/client/locales
 */

/** Textos em inglês. */
export const en = {
  groupLabel: 'Suggested replies',
} as const;

/** Textos em português. */
export const pt = {
  groupLabel: 'Respostas sugeridas',
} as const;

/** Textos em espanhol. */
export const es = {
  groupLabel: 'Respuestas sugeridas',
} as const;

/** Textos em chinês. */
export const zh = {
  groupLabel: '建议的回复',
} as const;

/** Chaves compartilhadas por todos os dicionários. */
export type ReplySuggestionsKey = keyof typeof en;

/** Dicionários completos por idioma. */
export const dictionaries: Record<'en' | 'pt' | 'es' | 'zh', Record<ReplySuggestionsKey, string>> = {
  en,
  pt,
  es,
  zh,
};
