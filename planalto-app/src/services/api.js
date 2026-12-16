import Constants from 'expo-constants';

// Endereço da API.
// 1) Se existir EXPO_PUBLIC_API_URL no arquivo .env do app, usa ele (ex.: API publicada no Render).
// 2) Senão, em desenvolvimento, usa o IP do computador que está rodando o Expo, na porta 3333.
//    Assim o celular com Expo Go encontra a API sem precisar digitar o IP.
function descobrirUrlDaApi() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  const hostUri = Constants.expoConfig?.hostUri; // ex.: "192.168.0.15:8081"
  const host = hostUri ? hostUri.split(':')[0] : 'localhost';
  return `http://${host}:3333`;
}

export const API_URL = descobrirUrlDaApi();

let tokenAtual = null;
export function definirToken(token) {
  tokenAtual = token;
}

// Erro com a mensagem que a API mandou ({ erro: "..." })
export class ErroApi extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

async function requisicao(metodo, caminho, corpo, { texto = false } = {}) {
  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(tokenAtual ? { Authorization: `Bearer ${tokenAtual}` } : {}),
      },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi(0, `Não foi possível conectar à API (${API_URL}). Verifique se o back-end está rodando.`);
  }

  if (texto && resposta.ok) return resposta.text();

  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new ErroApi(resposta.status, dados.erro || 'Algo deu errado. Tente novamente.');
  return dados;
}

const somenteDigitos = (valor) => String(valor).replace(/\D/g, '');

export const api = {
  // Conta
  cadastrar: (dados) => requisicao('POST', '/auth/cadastro', { ...dados, cpf: somenteDigitos(dados.cpf) }),
  entrar: (cpf, senha) => requisicao('POST', '/auth/login', { cpf: somenteDigitos(cpf), senha }),
  eu: () => requisicao('GET', '/auth/me'),

  // Recargas
  criarRecarga: (dados) => requisicao('POST', '/recargas', dados),
  buscarRecarga: (id) => requisicao('GET', `/recargas/${id}`),
  minhasRecargas: (limite = 10) => requisicao('GET', `/recargas?limite=${limite}`),

  // Relatório (administrador)
  relatorio: (inicio, fim) => requisicao('GET', `/admin/relatorios/recargas?inicio=${inicio}&fim=${fim}`),
  relatorioCsv: (inicio, fim) =>
    requisicao('GET', `/admin/relatorios/recargas?inicio=${inicio}&fim=${fim}&formato=csv`, null, { texto: true }),

  // Relatório diário de recargas (administrador) — data no formato AAAA-MM-DD
  relatorioDiario: (data) => requisicao('GET', `/admin/relatorios/diario?data=${data}`),
  relatorioDiarioCsv: (data) =>
    requisicao('GET', `/admin/relatorios/diario?data=${data}&formato=csv`, null, { texto: true }),
};

// "Lado do gateway" no ambiente de teste. Num gateway real, a tokenização seria feita
// pelo SDK do gateway e o número do cartão nunca passaria pela nossa API.
export const gatewaySimulado = {
  tokenizarCartao: (cartao) => requisicao('POST', '/gateway-simulado/cartoes/tokens', cartao),
  pagarPix: (gatewayId) => requisicao('POST', `/gateway-simulado/pix/${gatewayId}/pagar`),
  autenticar: (gatewayId, autenticacaoId, aprovar) =>
    requisicao('POST', `/gateway-simulado/autenticacoes/${gatewayId}`, { autenticacaoId, aprovar }),
};
