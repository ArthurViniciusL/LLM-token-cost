# Calculadora de TCO de LLM

Site interativo para comparar o Custo Total de Propriedade (TCO) entre três
modalidades comerciais de uso de LLMs — **Pay-As-You-Go (API)**, **Assinatura
por usuário (Per-Seat)** e **Infraestrutura dedicada / Self-Hosted** — a
partir dos mesmos parâmetros e fórmulas da planilha original.

Construído com **React 19 + Vite**, **Tailwind CSS v4** e componentes no
padrão **shadcn/ui**, com o tema de cor **cyan**.

## Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org) 18 ou superior.

```bash
# instalar as dependências
npm install

# rodar em modo desenvolvimento (http://localhost:5173)
npm run dev

# gerar a versão de produção (pasta dist/)
npm run build

# pré-visualizar a versão de produção
npm run preview
```

## Publicar o site

A pasta `dist/`, gerada por `npm run build`, contém arquivos estáticos
prontos para publicação em qualquer serviço de hospedagem estática (Vercel,
Netlify, Cloudflare Pages, GitHub Pages, S3, etc.).

## Estrutura do projeto

```
src/
├── components/
│   ├── ui/              componentes-base no padrão shadcn/ui (button, card, input, ...)
│   └── tco/              componentes específicos da calculadora (campos, gráfico, comparativo)
├── lib/
│   ├── useTcoModel.js    estado dos inputs e todas as fórmulas de cálculo
│   ├── format.js          formatação de moeda (USD) e números
│   └── utils.js            utilitário `cn` (classnames) do shadcn/ui
└── App.jsx                layout da página (painel de parâmetros + painel de resultados)
```

## Parâmetros calculados

Todas as fórmulas replicam exatamente a planilha original:

- **Consumo de tokens**: total de tokens de entrada/saída = volume mensal × médias por requisição.
- **Pay-As-You-Go**: `(tokens de entrada / 1M) × preço de entrada + (tokens de saída / 1M) × preço de saída`.
- **Assinatura por usuário**: `preço por usuário × número de usuários`.
- **Infraestrutura dedicada**: custo fixo mensal informado.
- **Recomendação**: a modalidade de menor custo mensal é destacada automaticamente, com o valor de economia em relação à opção mais cara.

Nenhum dado é enviado a um servidor — todo o cálculo acontece no navegador,
em tempo real, a cada alteração de campo.
