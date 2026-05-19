# Ficha de Estudos

App React criado com Vite para praticar deploy na Vercel e organizar fichas de
estudo sem banco de dados. Os dados ficam salvos no `localStorage` do navegador.

## Funcionalidades

- Cadastro de ficha com titulo, categoria e data de estudo obrigatorios.
- Campos opcionais para resumo, duvidas e aplicacao pratica.
- Status: `Novo`, `Estudando`, `Revisar` e `Concluido`.
- Proxima data de revisao por ficha.
- Destaque automatico para revisoes vencidas ou do dia atual.
- Busca por titulo.
- Filtros por categoria, status e revisao pendente.
- Edicao mantendo data de criacao e ultima atualizacao.
- Exclusao com confirmacao.
- Acao de marcar como revisada, registrando a data da revisao e sugerindo nova
  revisao em 7 dias.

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
