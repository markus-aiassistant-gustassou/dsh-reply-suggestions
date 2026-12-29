# test

<!-- agents-index:begin -->
## Index

### `client-harness.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `copySparse` | 104-111 | `source: readonly unknown[] \| undefined` | Copy an array keeping sparse holes as absent own properties. |
| `isRenderedNode` | 114-116 | `value: unknown` | Check whether a value is a structural node produced by the React stub. |
| `createPrimitives` | 121-130 | `names: readonly string[] = PRIMITIVE_NAMES` | Build one named stub per primitive, preserving its display name. |
| `createPrimitives.component` | 125-125 | none | Placeholder component exported under the primitive display name. |
| `loadClient` | 136-217 | `options: LoadClientOptions = {}` | Evaluate the built lazy-CJS bundle and return its registration, module exports and hook harness. |
| `loadClient.createElement` | 147-149 | `type: unknown, props: Record<string, unknown> \| null, ...children: unknown[]` | Create one React element node with normalized props. |
| `loadClient.useState` | 152-170 | `initial: unknown` | Provide forced or initial hook state and record every later update. |
| `loadClient.useState.setValue` | 162-168 | `next: unknown` | Replace the hook value and remember the update for assertions. |
| `loadClient.resetHooks` | 210-214 | none | Restart hook indexing and clear recorded updates before a fresh render. |
| `applyClient` | 224-258 | `module: ClientModule, options: ApplyClientOptions = {}` | Apply the client module to a stub context and capture its slot, locale, inject and effect registrations. |
| `makeT` | 264-275 | `dict: Record<string, string>` | Build a translator from a flat dictionary, filling {name} placeholders and falling back to the raw key when a key is missing. |
| `makeT.translate` | 266-273 | `key: string, params?: Record<string, unknown>` | Translate one key and fill its {name} placeholders. |
| `renderComponent` | 282-289 | `client: ClientHandle, component: ClientComponent, props: Record<string, unknown> = {}` | Render one component with a fresh hook cursor and the given props. |
| `walk` | 294-307 | `node: unknown, visit: (node: RenderedNode) => void` | Visit rendered nodes depth-first, descending into arrays, node children and props.children. |
| `findAll` | 313-319 | `root: unknown, predicate: (node: RenderedNode) => boolean` | Collect every rendered node matching a predicate, in walk order. |
| `findByType` | 325-327 | `root: unknown, type: unknown` | Return the first rendered node whose type equals the given component or element name. |
| `textOf` | 332-334 | `node: unknown` | Serialize a rendered tree to JSON for text assertions. |
| `recordProp` | 340-344 | `node: RenderedNode, key: string` | Read an object-valued prop, failing when it is missing or not an object. |
| `listProp` | 350-354 | `node: RenderedNode, key: string` | Read an array-valued prop, failing when it is missing or not an array. |
| `callbackProp` | 360-364 | `node: RenderedNode, key: string` | Read a function-valued prop so a test can invoke it, failing when it is missing or not a function. |

### `client.test.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `tailProps` | 14-47 | `overrides: { turn?: number; end?: unknown; view?: unknown; draft?: string; attachments?: readonly unknown[]; phase?: string; calls?: string[]; } = {}` | Monta props do componente de sugestões para um cenário. |
| `loadRegistered` | 50-65 | none | Carrega o cliente e devolve os componentes registrados. |
| `buttons` | 68-70 | `client: ReturnType<typeof loadClient>, root: unknown` | Botões desenhados pelo componente renderizado. |

### `projection.test.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `event` | 16-18 | `seq: number, type: string, data: unknown` | Monta um evento com seq e tipo. |
| `finalMessage` | 21-29 | `seq: number, turn: number` | Mensagem final com bloco válido de sugestões. |
| `bareMessage` | 32-38 | `seq: number, turn: number` | Mensagem final sem bloco de sugestões. |
<!-- agents-index:end -->
