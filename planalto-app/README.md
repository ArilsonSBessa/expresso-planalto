# Expresso Planalto — App (React Native / Expo)

Versão em React Native do site [SITE_PLANALTO](https://github.com/Jsantos-code/SITE_PLANALTO), com o mesmo layout e as mesmas cores, agora com **recarga por Pix, Débito e Crédito** e **relatório de entradas por modalidade**.

- **Expo SDK 58**, React Native 0.88, **Expo Router** (cada página do site virou uma tela)
- Fontes do site: DM Sans, Outfit e Manrope (`@expo-google-fonts`)
- SVGs do site (logo e ônibus) convertidos para `react-native-svg`
- Gradientes com `expo-linear-gradient`
- QR Code do Pix com `react-native-qrcode-svg` e "copia e cola" com `expo-clipboard`
- Login, cadastro, saldo e recargas vêm do back-end **planalto-backend** (Node/Express + PostgreSQL)

> O pagamento é feito num **gateway simulado**: o fluxo é igual ao real, mas nenhum dinheiro é movimentado.

## Estrutura de pastas

```
planalto-app/
├── app.json                  # nome, ícone, splash, scheme, plugins
├── package.json              # "main": "expo-router/entry"
├── .env.example              # EXPO_PUBLIC_API_URL (opcional)
├── assets/                   # ícone, splash e favicon com a marca EP
└── src/
    ├── app/                  # TELAS (Expo Router: cada arquivo = uma rota)
    │   ├── _layout.js        # carrega fontes, AuthProvider e Stack
    │   ├── index.js          # Home            (index.html)
    │   ├── recarga-online.js # Login + painel: saldo, nova recarga, forma de pagamento, minhas recargas
    │   ├── pagamento.js      # NOVA: Pix (QR Code), cartão de crédito e de débito (com autenticação)
    │   ├── relatorio.js      # NOVA: relatório de entradas por modalidade (só administrador)
    │   ├── cadastro.js       # Cadastro        (cadastro.html) -> cria a conta na API
    │   └── fale-conosco.js   # Fale Conosco    (fale-conosco.html)
    ├── components/
    │   ├── Screen.js         # header + fundo em gradiente + conteúdo + footer
    │   ├── Header.js         # logo + menu hambúrguer (menu em linha em telas largas)
    │   ├── Footer.js         # rodapé com WhatsApp, e-mail e telefone
    │   ├── LogoMark.js       # logo SVG do header
    │   ├── BusRoute.js       # ilustração da rota com o ônibus (Home)
    │   ├── recarga.js        # NOVO: seletor Pix/Débito/Crédito, selo de status, item do extrato
    │   └── ui.js             # Card, Button, Field (input) e AlertBox
    ├── context/
    │   └── AuthContext.js    # login, usuário e saldo vindos da API
    ├── services/
    │   └── api.js            # NOVO: chamadas à API e ao gateway simulado
    ├── theme/
    │   └── index.js          # cores e fontes tiradas do style.css
    └── utils/
        ├── contact.js        # links de WhatsApp, mailto e tel
        └── format.js         # moeda, máscaras (CPF, cartão, validade, data), validação de CPF
```

## Como abrir

> Dica: crie as pastas **fora do OneDrive** (ex.: `C:\dev\planalto-app` e `C:\dev\planalto-backend`). O OneDrive costuma travar a `node_modules`.

**1. Suba o back-end primeiro** (veja o README do `planalto-backend`). Ele precisa estar rodando em `http://localhost:3333`.

**2. Depois o app:**

```powershell
cd C:\dev\planalto-app
npm install
npx expo install --fix
npx expo start
```

- **Celular:** abra o app **Expo Go** e leia o QR Code. Celular e computador no **mesmo Wi-Fi**.
- **Android Studio:** aperte `a` no terminal.
- **Navegador:** aperte `w`.

O app descobre sozinho o endereço da API: usa o IP do computador que está rodando o Expo, na porta 3333. Se usar `--tunnel` ou publicar a API (Render, Oracle Cloud…), copie `.env.example` para `.env` e preencha `EXPO_PUBLIC_API_URL`.

### Logins de teste (criados pelo `npm run db:seed` do back-end)

| Perfil | CPF | Senha |
|---|---|---|
| Administrador (vê o relatório) | 529.982.247-25 | admin123 |
| Usuário demo | 111.444.777-35 | teste123 |

### Cartões de teste

| Número | Resultado |
|---|---|
| 4111 1111 1111 1234 | aprovado |
| terminado em 0000 | recusado pelo emissor |
| terminado em 1111 | saldo/limite insuficiente |

Qualquer nome, validade futura (MM/AA) e CVV de 3 dígitos.

## Como a recarga funciona

1. No painel, o usuário escolhe o **valor** (R$ 5,00 a R$ 500,00) e a **forma de pagamento**.
2. **Pix:** a API gera a cobrança e o app mostra o QR Code, o código copia e cola e o tempo para expirar (10 min). No teste, o botão **"Simular pagamento do Pix"** faz o papel do banco.
3. **Crédito:** o cartão é transformado em **token** pelo gateway e a recarga volta aprovada ou recusada na hora.
4. **Débito:** igual ao crédito, mas antes aparece a tela de **autenticação do banco** (3DS). "Autorizar" aprova e "Cancelar" recusa.
5. Enquanto a recarga está pendente, o app consulta o status a cada 3 s. Quem aprova é o **webhook do gateway** no back-end, nunca o app.
6. O administrador vê o botão **"Relatório de entradas por modalidade"**: total do período, total/quantidade/ticket médio/% de cada modalidade, taxa de aprovação e exportação em CSV.

## O que cada tela faz

| Site | App | Funcionalidades |
|---|---|---|
| `index.html` | `src/app/index.js` | Título, botões "Acessar recarga" e "Fale conosco", destaques, ilustração do ônibus na rota |
| `recarga-online.html` | `src/app/recarga-online.js` | Login com CPF e senha na API → painel com saldo real e número do Cartão Cidadão, valores rápidos (20/50/100/150), outro valor, escolha Pix/Débito/Crédito, últimas 5 recargas com status, botão Sair |
| — | `src/app/pagamento.js` | QR Code Pix com contagem regressiva e copia e cola; formulário de cartão; autenticação do débito; tela de resultado (aprovada, recusada ou expirada) |
| — | `src/app/relatorio.js` | Período (Hoje, 7 dias, Este mês, 30 dias ou datas), total geral, cartões por modalidade com barra de %, taxa de aprovação, exportar CSV |
| `cadastro.html` | `src/app/cadastro.js` | Formulário com nome, CPF (com dígito verificador), e-mail, senha e confirmação. Cria a conta na API |
| `fale-conosco.html` | `src/app/fale-conosco.js` | Cards de WhatsApp, e-mail, telefone (abrem o app do celular) e horário, mais o card da empresa (razão social e CNPJ) |
| Header/Footer | `Header.js` / `Footer.js` | Menu hambúrguer com a página ativa destacada. Links de contato no rodapé |

## Observações

- O login fica só na memória: fechar o app sai da conta.
- O QR Code do Pix é **simulado** (não é um BR Code real); nenhum banco consegue pagá-lo.
- No mundo real, os dados do cartão iriam direto para o gateway (SDK ou checkout dele). Aqui a rota `/gateway-simulado` faz esse papel.

## Confira

- [ ] Back-end rodando (`npm run dev` em `planalto-backend`)
- [ ] `npx expo start` abre o app sem erros
- [ ] Menu hambúrguer abre/fecha e leva às 3 páginas, com a página atual destacada
- [ ] Cadastro: CPF inválido mostra erro; tudo certo → conta criada e dá para entrar com ela
- [ ] Recarga: login com o usuário demo mostra saldo e "Minhas recargas"
- [ ] Recarga: valor abaixo de R$ 5,00 ou acima de R$ 500,00 mostra erro
- [ ] Pix: aparece o QR Code e a contagem; "Simular pagamento" → "Recarga aprovada!" e o saldo sobe
- [ ] Crédito com 4111 1111 1111 1234 → aprovada; com final 0000 → recusada e o saldo não muda
- [ ] Débito: tela do banco → "Autorizar" aprova; "Cancelar" recusa
- [ ] Voltar para a conta mostra a recarga nova no extrato
- [ ] Admin: botão do relatório aparece; os atalhos de período funcionam; Pix, Débito e Crédito aparecem com totais
- [ ] Exportar CSV baixa (web) ou abre o compartilhar (celular)
- [ ] Fale Conosco e rodapé: os botões abrem WhatsApp, e-mail e discador
