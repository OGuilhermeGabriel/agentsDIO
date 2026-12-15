# Assistente Financeiro Bancário com MCP (Pluggy + Plaid)

Web app em formato de chat em português que responde sobre contas, saldos e transações de um banco fictício, unindo a documentação oficial da Pluggy (via MCP) e dados de teste do ambiente Sandbox da Plaid (via MCP).

> Aviso: todos os dados financeiros exibidos no app e neste repositório são fictícios (Plaid Sandbox) e não representam contas reais nem o Open Finance Brasil em produção.

---

## 1. Onde o cliente já está, o que o assistente responde e de onde vem cada dado

### Contexto do app
O assistente foi inserido diretamente no app de banco digital do cliente (onde ele já consulta suas finanças), oferecendo um chat em linguagem simples para consultar saldos, dívidas de cartão, empréstimos e histórico de gastos sem navegar por vários menus.

### O que o assistente responde
- Saldos por conta (conta corrente, poupança, investimentos, cartões de crédito e empréstimos), diferenciando dinheiro disponível de dívida/fatura em aberto.
- Resumo de transações recentes, separando saídas (valores positivos na Plaid) de entradas/estornos (valores negativos na Plaid).
- Três padrões de gasto: gastos por categoria, gastos recorrentes mensais e evolução de gastos mês a mês.
- Conversão declarada dos valores de dólar (USD) para reais (BRL) usando a taxa fixa informada na tela (`1 USD = R$ 5,80`).

### Caminho de cada dado (da pergunta até o endpoint)
1. Conceitos do Open Finance brasileiro (ex.: o que é um Item):
   - Pergunta na IA -> Servidor MCP da Pluggy (`https://mcp.pluggy.ai/mcp`) -> ferramentas `search_docs` e `get_guide` -> documentação oficial da Pluggy (`/pt/docs/connections/item`).
   - Segundo a documentação da Pluggy, um Item é a representação de uma conexão com um Conector específico de uma instituição financeira e serve como ponto de entrada para acessar os produtos financeiros autorizados pelo usuário (contas, transações, investimentos etc.), geralmente criado via Pluggy Connect Widget com consentimento e sincronização automática.
2. Criação do banco fictício de teste:
   - Comando na IA -> Servidor MCP da Plaid (`mcp-server-plaid`) -> ferramenta `get_sandbox_access_token` (`initial_products="transactions"`) -> cria um Item de teste no ambiente Sandbox da Plaid.
3. Contas e saldos (ex.: "Qual é o meu saldo?" ou "Quanto devo no cartão?"):
   - Origem: endpoint `POST https://sandbox.plaid.com/accounts/balance/get` (14 contas fictícias retornadas).
   - Contas do tipo `credit` e `loan` representam dívida/fatura em aberto no campo `current`.
4. Transações e padrões de gasto (ex.: "Mostre meus gastos por categoria"):
   - Origem: endpoint `POST https://sandbox.plaid.com/transactions/get` (48 transações nos últimos 4 ciclos mensais: 42 saídas somando US$ 33.448,38 e 6 entradas/estornos somando US$ 1.512,66).
   - Na etapa 1 do app publicado no Lovable, esses dados fictícios coletados do Sandbox ficam embarcados localmente no frontend para que nenhuma chave ou token seja exposto.

---

## 2. Como configurar os servidores MCP da Pluggy e da Plaid

No Antigravity, os servidores MCP são configurados no arquivo global `~/.gemini/config/mcp_config.json` (nenhuma credencial real é versionada no repositório):

```json
{
  "mcpServers": {
    "pluggy": {
      "url": "https://mcp.pluggy.ai/mcp"
    },
    "plaid": {
      "command": "/home/SEU_USUARIO/.local/bin/uvx",
      "args": [
        "--with",
        "plaid-python==29.0.0",
        "mcp-server-plaid"
      ],
      "env": {
        "PLAID_CLIENT_ID": "SEU_CLIENT_ID_SANDBOX",
        "PLAID_SECRET": "SEU_SECRET_SANDBOX"
      }
    }
  }
}
```

Observações de configuração:
- Pluggy: usa transporte Streamable HTTP (`https://mcp.pluggy.ai/mcp`), sem necessidade de chave de API para consultar a documentação.
- Plaid: usa transporte STDIO via `uvx` (instalado com `uv`) e as credenciais de Sandbox obtidas no Plaid Dashboard em Developers > Keys. O argumento `--with plaid-python==29.0.0` garante compatibilidade com o módulo `plaid.api` esperado pelo `mcp-server-plaid`.

---

## 3. Especificação enviada ao Lovable e ajustes realizados

A especificação foi escrita no formato OpenSpec e enviada primeiro no modo chat do Lovable para alinhamento antes da geração do código.

Resumo do prompt enviado:
- Contexto: app de banco digital em português ("Banco Sandbox — Assistente Financeiro") rodando 100% no cliente (Etapa 1), sem login nem exposição de chaves de API.
- Aviso obrigatório: banner permanente informando que os dados são fictícios (Plaid Sandbox) e não representam contas reais ou Open Finance Brasil em produção, junto com a cotação declarada (`1 USD = R$ 5,80`).
- Interface: painel lateral com resumo das 14 contas e área principal de chat com perguntas rápidas clicáveis e campo livre.
- Regras de negócio: base local em TypeScript com as 14 contas e 48 transações obtidas do Sandbox da Plaid, respeitando que na Plaid valor positivo é saída e negativo é entrada/estorno, e deixando claro que saldos de `credit` e `loan` representam dívida/fatura em aberto.

Ajustes e validações feitos no Lovable:
- Validação prévia no modo chat confirmando a arquitetura da Etapa 1 (dados fictícios locais, sem login e sem chamadas externas à Plaid com chaves expostas).
- Geração do app bancário em português com painel de resumo das contas, perguntas rápidas, respostas com valores em US$ e R$ (cotação declarada `1 USD = R$ 5,80`) e 11 testes automatizados aprovados.
- Código-fonte exportado do Lovable e organizado em [`./app/`](./app/).

---

## 4. Melhoria escolhida, app publicado e evidências

### Melhoria escolhida
Mostrar os valores também em reais (BRL), com a conversão declarada: todos os saldos, totais e transações exibem o valor original em dólar (US$) acompanhado do equivalente em reais (R$) usando a cotação fixa declarada (`1 USD = R$ 5,80`).

### Endereço do app publicado
- App no Lovable: https://pixel-perfect-promise-5488.lovable.app
- Código-fonte do app: [`./app/`](./app/)
