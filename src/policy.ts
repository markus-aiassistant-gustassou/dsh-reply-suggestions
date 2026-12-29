/**
 * Instrução fixa de sugestões e a decisão de quando aplicá-la.
 *
 * A seção do prompt só entra para o agente principal: subagentes não têm
 * chat com botões e só gastariam tokens.
 *
 * @module dsh-reply-suggestions/policy
 */

/** Nome da seção no prompt, estável entre recargas do plugin. */
export const SECTION_NAME = 'reply-suggestions:policy';

/** Ordem da seção: depois das referências a arquivos, antes do sufixo de persona. */
export const SECTION_ORDER = 9500;

/** Aviso enviado quando a instrução deixa de valer. */
export const SECTION_RETIREMENT = 'Reply suggestion instructions no longer apply.';

/** Texto exato que vai ao prompt dos agentes principais. */
export const SECTION_TEXT = [
  'Reply suggestions:',
  'When you finish a reply to the user, end it with exactly one fenced code block using the language tag `dsh-suggestions`, with this body shape:',
  '{"suggestions":[{"label":"...","text":"..."},{"label":"...","text":"..."}]}',
  'Rules:',
  '- Include 1 to 3 suggestions, chosen for the user\'s most likely next messages. Write both fields in the same language as the user\'s latest message.',
  '- `label` is a very short summary of the suggestion, shown on the button: a brief topic or question, ideally under 42 characters.',
  '- `text` is the complete plain-text message the user could send as-is when clicking the button.',
  '- Put the block at the very end of the reply and write nothing after it.',
  '- Do not mention the block or its suggestions. The app hides the block and shows each label as a button side by side; clicking one sends that suggestion\'s `text` as the user\'s next message.',
  '- Do not add this block while working with tools or when you are not giving the user a final reply.',
].join('\n');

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
export function sectionTextFor(context: AssembleContextLike | undefined): string {
  const agent = context?.agent;
  if (agent === undefined) return '';
  if (agent.session?.header?.origin === 'subagent') return '';
  return SECTION_TEXT;
}
