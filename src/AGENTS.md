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
| `normalizeSuggestions` | 80-92 | `values: readonly unknown[]` | Normaliza candidatas a sugestão: só textos, espaços colapsados, sem vazias nem repetidas, no máximo três. |
| `candidatesOf` | 95-102 | `parsed: unknown` | Extrai candidatas de um JSON já interpretado; `undefined` quando o formato não serve. |
| `plainLines` | 105-115 | `content: string` | Reserva em texto simples: uma sugestão por linha, sem marcador de lista. |
| `suggestionsOfBlock` | 118-129 | `content: string` | Converte o conteúdo de uma cerca em sugestões, ou `null` quando inválido. |
| `parseSuggestions` | 136-143 | `text: string` | Sugestões de um texto de resposta: o último bloco válido vence. |
| `suggestionsFromContent` | 150-161 | `content: unknown` | Sugestões dos blocos de texto de uma mensagem do assistente. |

### `policy.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `sectionTextFor` | 47-52 | `context: AssembleContextLike \| undefined` | Texto da seção para um contexto de montagem. |

### `projection.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `recordOf` | 56-58 | `data: unknown` | Lê um registro dos dados do evento, ou `undefined`. |
| `cleared` | 61-63 | `state: ReplySuggestionsState` | Limpa as sugestões atuais; estado já limpo volta igual, sem republicar. |
| `applyReplySuggestionEvent` | 71-100 | `state: ReplySuggestionsState, event: SessionEventLike` | Transição pura da projeção. |
<!-- agents-index:end -->

<!-- folder-indexes:begin -->
## Folder indexes

- [src/client/AGENTS.md](client/AGENTS.md)
<!-- folder-indexes:end -->
