# Orkio Fintech Frontend MVP

Frontend standalone para a vertical Fintegra Capital / PatroAI.

## Rotas

- `/` redireciona visualmente para a landing fintech
- `/fintech`
- `/fintech/onboarding`
- `/fintech/app`

## Deploy Railway

Build Command:

```bash
npm install && npm run build
```

Start Command:

```bash
npm run start
```

Porta:

```env
PORT=8080
```

## Variáveis mínimas

```env
VITE_API_BASE_URL="https://api-patchd-governance-ready-production.up.railway.app"
VITE_ENABLE_FINTECH="1"
VITE_FINTECH_BRAND_NAME="Fintegra Capital"
VITE_FINTECH_PUBLIC_PATH="/fintech"
VITE_FINTECH_MVP_MODE="1"
```

## Observação operacional

Este pacote é standalone. Ele não depende do `orkio-web-PATCHD-patroai-integrated`.
A integração com backend usa `VITE_API_BASE_URL` e faz fallback local quando o endpoint específico não estiver disponível.
