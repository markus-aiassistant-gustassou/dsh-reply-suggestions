/**
 * Tipos mínimos do contexto do cliente usados pelo plugin.
 *
 * O componente lê a projeção e o rascunho pelas props padrão do slot de
 * sessão e age pelas `inputActions` públicas do composer.
 *
 * @module dsh-reply-suggestions/client/context
 */

/** Função de tradução vinculada ao namespace do plugin. */
export type Translate = (key: string) => string;

/** Opções de registro de slot aceitas pelo serviço `slots`. */
export interface SlotRegistrationOptions {
  readonly name: string;
  readonly id?: string;
  readonly key?: string;
  readonly order?: number;
  readonly locale?: string;
  readonly [option: string]: unknown;
}

/** Serviço de slots mínimo do cliente. */
export interface SlotsLike {
  inject(name: string, callback: () => unknown): unknown;
  register(options: SlotRegistrationOptions, component: unknown): unknown;
}

/** Contexto mínimo do cliente usado na entrada do plugin. */
export interface ClientContext {
  readonly slots: SlotsLike;
  readonly locale: {
    register(ns: string, dictionaries: Record<string, Record<string, string>>): unknown;
    bind(ns: string): Translate;
  };
  effect?: (callback: () => unknown, label?: string) => unknown;
}
