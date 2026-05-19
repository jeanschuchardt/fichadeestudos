# Ficha de Estudos

App React criado com Vite para praticar deploy na Vercel e organizar fichas de
estudo sem banco de dados. Os dados ficam salvos no `localStorage` do navegador.

## Funcionalidades

- Cadastro de ficha por modal aberto pelo botao flutuante `+`, com titulo,
  categoria e data de estudo obrigatorios.
- Campos opcionais para resumo, duvidas e aplicacao pratica.
- Status: `Novo`, `Estudando`, `Revisar` e `Concluido`.
- Proxima data de revisao por ficha.
- Destaque automatico para revisoes vencidas ou do dia atual.
- Busca por titulo.
- Filtros por categoria, status e revisao pendente.
- Tabs na biblioteca para alternar entre fichas cadastradas e grupos por
  categoria.
- Modal de leitura ao clicar em uma ficha, tanto na lista quanto nos grupos.
- Edicao por modal mantendo data de criacao e ultima atualizacao.
- Exclusao com confirmacao.
- Acao de marcar como revisada, registrando a data da revisao e sugerindo nova
  revisao em 7 dias.
- Importacao em lote por CSV colado ou arquivo `.csv`.
- Proxima revisao automatica em 7 dias quando nao for informada.

## Formato do CSV

Campos obrigatorios:

- `titulo`
- `categoria`
- `dataEstudo`

Campos opcionais:

- `resumo`
- `duvidas`
- `aplicacaoPratica`
- `proximaRevisao`

Exemplo:

```csv
titulo,categoria,dataEstudo,resumo,duvidas,aplicacaoPratica,proximaRevisao
Props no React,Frontend,2026-05-19,Props passam dados entre componentes,,Criar componente Card,2026-05-26
```

Toda ficha importada entra com status `Novo`. Quando `proximaRevisao` fica em
branco, o app agenda automaticamente 7 dias depois de `dataEstudo`.

## Rodar localmente

```bash
npm install
npm run dev
```

## Validar antes do deploy

```bash
npm run lint
npm run build
```

## Deploy na Vercel

1. Crie um repositorio no GitHub e envie este projeto.
2. Acesse <https://vercel.com/new>.
3. Importe o repositorio.
4. Use as configuracoes padrao do Vite:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Clique em `Deploy`.
