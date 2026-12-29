# dsh-reply-suggestions

Extensão local do DSH que transforma sugestões de próxima mensagem do modelo em botões clicáveis abaixo da última resposta, como no aplicativo Gemini.

## O que faz

- Acrescenta uma instrução fixa ao prompt de agentes principais para terminar respostas finais com um bloco escondido `dsh-suggestions` contendo de 1 a 3 sugestões, cada uma com um resumo curto (`label`) e a mensagem completa (`text`).
- O host calcula e guarda as sugestões da última resposta concluída a partir do histórico da sessão (projeção `replySuggestions`).
- O cliente Web desenha os cartões lado a lado no rodapé do turno (`conversation.chat.turnTail`), mostrando só o resumo, e esconde o bloco bruto em qualquer resposta (`conversation.chat.markdown.fence`).
- Clique com campo vazio envia o texto completo da sugestão. Com rascunho ou anexo, acrescenta ao rascunho sem enviar.

## Desenvolvimento

```sh
npm install
npm test
```

O plugin é um bundle DSH: Host em `src/index.ts` e cliente Web compilado para `dist/client.js` pelo `scripts/build-client.mjs`.

## Publicação

Publicado em `markus-aiassistant-gustassou/dsh-reply-suggestions`.
