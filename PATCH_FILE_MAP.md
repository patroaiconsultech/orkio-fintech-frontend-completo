# Mapa de Arquivos — Frontend Completo Standalone

## Raiz

- `package.json` → scripts, dependências e engine Node.
- `railway.json` → build/start no Railway.
- `server.js` → servidor estático Node com fallback SPA.
- `vite.config.js` → configuração Vite.
- `index.html` → entrada HTML.
- `.env.example` → variáveis mínimas.
- `README.md` → instruções de deploy.

## src

- `src/main.jsx` → bootstrap React.
- `src/App.jsx` → roteamento leve por pathname.
- `src/styles.css` → layout visual completo.
- `src/lib/fintechApi.js` → API, localStorage, stream e fallback.
- `src/routes/FintechLanding.jsx` → landing.
- `src/routes/FintechLeadWizard.jsx` → onboarding / lead.
- `src/routes/FintechConsole.jsx` → console da operação.
- `src/components/fintech/CreditPipeline.jsx` → esteira de crédito.
- `src/components/fintech/AgentCard.jsx` → cards dos agentes.
- `src/components/fintech/OperationSummary.jsx` → resumo da operação.
