# Movimento Livre | Avaliação fisioterapêutica

Página da campanha e workflow n8n para receber pedidos de avaliação gratuita da Clínica Movimento Livre, organizar a prioridade de retorno e avisar a recepção sobre casos urgentes.

## Como funciona

1. A pessoa preenche o formulário e autoriza o uso dos dados para contato.
2. O webhook do n8n normaliza nome, e-mail, WhatsApp e dor; valida os campos e recusa consentimento ausente, campo isca preenchido ou dados inválidos.
3. O fluxo consulta a aba `Pedidos`. Um WhatsApp que já aparece na planilha no mesmo dia recebe aviso de duplicidade e não é registrado de novo.
4. Os novos pedidos são classificados e adicionados à planilha. Pós-cirúrgico ou dor 7-10 é urgente; dor 4-6 é prioritária; dor 0-3 é rotina.
5. Os pedidos urgentes geram um aviso no Telegram. A página recebe a confirmação correspondente à prioridade.

## Configuração

1. Importe [`n8n/movimento-livre-avaliacoes.json`](n8n/movimento-livre-avaliacoes.json) no n8n.
2. Crie uma planilha Google com uma aba chamada `Pedidos` e esta linha de cabeçalho, respeitando os nomes das colunas:

   `dataHora | dia | nome | whatsapp | email | unidade | queixa | dor | periodo | consentimento | prioridade`

3. Nos dois nós Google Sheets, selecione sua credencial Google e substitua `COLE_O_ID_DA_PLANILHA_AQUI` pelo ID da planilha. O ID é o trecho entre `/d/` e `/edit` na URL.
4. No nó Telegram, selecione uma credencial de bot e preencha o chat ID da recepção.
5. Salve e ative o workflow. Copie a URL de produção exibida pelo nó Webhook.
6. Em `app.js`, substitua `COLE_A_URL_DE_PRODUCAO_DO_WEBHOOK_AQUI` pela URL de produção do n8n. Publique a raiz deste repositório pelo GitHub Pages.

As credenciais não são incluídas no arquivo exportado. O envio do formulário depende do workflow ativo, dos dois nós Google Sheets configurados e do Telegram configurado para o caminho urgente. O webhook permite requisições CORS de qualquer origem para facilitar a página estática; em produção, restrinja as origens ao domínio publicado quando sua instalação n8n permitir essa configuração.

## Como testar

- `Carlos`, queixa `Pós-cirúrgico`, dor `3`: urgente; deve registrar, avisar no Telegram e responder que a clínica liga hoje.
- `Fernanda`, queixa `Coluna`, dor `8`: urgente.
- `Roberto`, queixa `Ombro`, dor `5`: prioritário; retorno em até 1 dia útil.
- `Patrícia`, queixa `Outro`, dor `1`: rotina; retorno em até 3 dias úteis.
- Dor `doze`, `15` ou consentimento desmarcado: erro claro, sem registro.
- Envie novamente o mesmo WhatsApp no mesmo dia: aviso de duplicidade, sem uma segunda linha na planilha.
- Preencha o campo invisível `website`: o pedido é recusado como tentativa automatizada.

Use dados fictícios durante a demonstração. Dor e queixa são dados de saúde; limite o acesso à planilha e às credenciais e use esses dados apenas para o atendimento autorizado.

## Publicação da página

O formulário é uma página estática, sem dependências de build. Para publicar, abra **Settings → Pages** no GitHub, escolha a branch `main` e a pasta `/ (root)`. Depois da publicação, confirme que a URL do webhook de produção está configurada em `app.js` e que o n8n está ativo.