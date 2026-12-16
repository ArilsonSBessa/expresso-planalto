# Expresso Planalto — Recarga do Passe Online (PI)

Duas pastas:

| Pasta | O que é |
|---|---|
| `planalto-backend/` | API Node.js/Express + PostgreSQL: login, recargas Pix/Débito/Crédito com gateway simulado, webhook e relatório por modalidade |
| `planalto-app/` | App React Native/Expo: painel, pagamento (QR Pix, cartão, autenticação do débito) e tela de relatório para o administrador |

## Ordem para rodar

1. `planalto-backend` → `npm install`, configurar `.env`, `npm run db:init`, `npm run db:seed`, `npm run dev`
2. `planalto-app` → `npm install`, `npx expo install --fix`, `npx expo start`

Cada pasta tem seu próprio README com o passo a passo e o checklist "Confira".
