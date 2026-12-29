# src

<!-- agents-index:begin -->
## Index

### `click.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `planSuggestionClick` | 34-45 | `input: SuggestionClickInput` | Decide o que o clique faz com o rascunho. |

### `index.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `apply` | 57-65 | `ctx: PluginContext` | Registra a projeção das sugestões e a instrução fixa do prompt. |

### `parse.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `languageOf` | 28-30 | `info: string` | Primeira palavra da info string, em minúsculas, como o chat despacha cercas. |
| `opened` | 33-48 | `line: string` | A cerca que uma linha abre, ou `undefined` quando a linha não abre nenhuma. |
| `suggestionFences` | 57-72 | `text: string` | Conteúdos das cercas `dsh-suggestions` de um texto, em ordem. |
| `cleanText` | 78-80 | `value: string` | Colapsa espaços de um texto qualquer. |
| `fieldText` | 83-85 | `value: unknown` | Texto do campo, quando é string não vazia já limpa. |
| `shortLabel` | 93-100 | `text: string` | Resumo curto derivado de um texto completo, usado quando o modelo não fornece um rótulo próprio. |
| `suggestionOfValue` | 103-114 | `value: unknown` | Converte um valor candidato em sugestão com rótulo e texto completo. |
| `normalizeSuggestions` | 122-133 | `values: readonly unknown[]` | Normaliza candidatas a sugestão: texto e resumo limpos, sem vazias nem repetidas pelo texto completo, no máximo três. |
| `candidatesOf` | 136-143 | `parsed: unknown` | Extrai candidatas de um JSON já interpretado; `undefined` quando o formato não serve. |
| `plainLines` | 146-156 | `content: string` | Reserva em texto simples: uma sugestão por linha, sem marcador de lista. |
| `suggestionsOfBlock` | 159-170 | `content: string` | Converte o conteúdo de uma cerca em sugestões, ou `null` quando inválido. |
| `parseSuggestions` | 177-184 | `text: string` | Sugestões de um texto de resposta: o último bloco válido vence. |
| `suggestionsFromContent` | 191-202 | `content: unknown` | Sugestões dos blocos de texto de uma mensagem do assistente. |

### `policy.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `sectionTextFor` | 49-54 | `context: AssembleContextLike \| undefined` | Texto da seção para um contexto de montagem. |

### `projection.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `recordOf` | 59-61 | `data: unknown` | Lê um registro dos dados do evento, ou `undefined`. |
| `cleared` | 64-66 | `state: ReplySuggestionsState` | Limpa as sugestões atuais; estado já limpo volta igual, sem republicar. |
| `applyReplySuggestionEvent` | 74-103 | `state: ReplySuggestionsState, event: SessionEventLike` | Transição pura da projeção. |
<!-- agents-index:end -->

<!-- folder-indexes:begin -->
## Folder indexes

- [src/client/AGENTS.md](client/AGENTS.md)
<!-- folder-indexes:end -->
