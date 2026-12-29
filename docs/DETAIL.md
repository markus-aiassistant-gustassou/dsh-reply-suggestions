# Sugestões de resposta

Este plugin mostra de uma a três sugestões de próxima mensagem como botões logo abaixo da última resposta concluída no chat Web do DSH.

## Como funciona

1. O plugin acrescenta uma instrução fixa ao prompt dos agentes principais.
2. O modelo termina a resposta com um bloco escondido `dsh-suggestions` em JSON, com resumo curto e texto completo por sugestão.
3. O servidor calcula as sugestões a partir do histórico salvo da conversa.
4. O navegador desenha os cartões lado a lado mostrando só o resumo, e esconde o bloco bruto.

## Clique

- Campo vazio e sem anexos: a sugestão é enviada como próxima mensagem.
- Com rascunho escrito ou anexo: a sugestão é acrescentada ao rascunho, sem enviar e sem apagar o que já está lá.

## Limites

- Só a última resposta concluída mostra botões.
- Se o modelo não seguir o formato, não aparecem botões.
- Subagentes não recebem a instrução.
