import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import Screen from '../components/Screen';
import { AlertBox, Button, Card, Field } from '../components/ui';
import { StatusBadge } from '../components/recarga';
import { useAuth } from '../context/AuthContext';
import { api, gatewaySimulado } from '../services/api';
import { colors, fonts } from '../theme';
import { MODALIDADES, formatCurrency, maskCardNumber, maskExpiry } from '../utils/format';

const INTERVALO_CONSULTA = 3000; // consulta o status a cada 3 s enquanto está pendente

/*
 * Etapas:
 *   Pix:     criando -> pix (QR Code) -> resultado
 *   Crédito: cartao -> criando -> resultado
 *   Débito:  cartao -> criando -> autenticacao (banco) -> aguardando -> resultado
 */
export default function PagamentoScreen() {
  const { isLoggedIn } = useAuth();
  const params = useLocalSearchParams();
  const valor = Number(params.valor);
  const modalidade = String(params.modalidade || '');

  if (!isLoggedIn) return <Redirect href="/recarga-online" />;
  if (!MODALIDADES[modalidade] || !Number.isFinite(valor)) return <Redirect href="/recarga-online" />;

  return (
    <Screen maxWidth={560}>
      <Pagamento valor={valor} modalidade={modalidade} />
    </Screen>
  );
}

function Pagamento({ valor, modalidade }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [etapa, setEtapa] = useState(modalidade === 'pix' ? 'criando' : 'cartao');
  const [recarga, setRecarga] = useState(null);
  const [erro, setErro] = useState('');
  const pixSolicitado = useRef(false);

  const finalizar = useCallback(
    (atualizada) => {
      setRecarga(atualizada);
      setEtapa('resultado');
      if (atualizada.status === 'aprovado') refreshUser().catch(() => {});
    },
    [refreshUser]
  );

  const criarPix = useCallback(async () => {
    setErro('');
    setEtapa('criando');
    try {
      const { recarga: nova } = await api.criarRecarga({ valor, modalidade: 'pix' });
      setRecarga(nova);
      setEtapa('pix');
    } catch (e) {
      setErro(e.message);
      setEtapa('falha');
    }
  }, [valor]);

  // Pix: gera a cobrança assim que a tela abre (o ref evita gerar duas em modo de desenvolvimento)
  useEffect(() => {
    if (modalidade !== 'pix' || pixSolicitado.current) return;
    pixSolicitado.current = true;
    criarPix();
  }, [modalidade, criarPix]);

  // Enquanto estiver pendente, pergunta à API se o pagamento já foi confirmado pelo webhook
  useEffect(() => {
    if (!recarga || recarga.status !== 'pendente' || !['pix', 'aguardando'].includes(etapa)) return undefined;
    const timer = setInterval(async () => {
      try {
        const { recarga: atualizada } = await api.buscarRecarga(recarga.id);
        if (atualizada.status !== 'pendente') finalizar(atualizada);
      } catch {
        // falha momentânea de rede: tenta de novo no próximo ciclo
      }
    }, INTERVALO_CONSULTA);
    return () => clearInterval(timer);
  }, [recarga, etapa, finalizar]);

  async function pagarComCartao(cartao) {
    setErro('');
    setEtapa('criando');
    try {
      // 1) O "gateway" transforma o cartão num token (o número não vai para a nossa API)
      const { token } = await gatewaySimulado.tokenizarCartao({ ...cartao, tipo: modalidade });
      // 2) A API cria a recarga com o token
      const { recarga: nova } = await api.criarRecarga({ valor, modalidade, cartaoToken: token });
      if (nova.status === 'pendente') {
        setRecarga(nova);
        setEtapa('autenticacao'); // débito: falta confirmar no banco
      } else {
        finalizar(nova); // crédito: já volta aprovado ou recusado
      }
    } catch (e) {
      setErro(e.message);
      setEtapa('cartao');
    }
  }

  async function autenticar(aprovar) {
    setErro('');
    setEtapa('aguardando');
    try {
      await gatewaySimulado.autenticar(recarga.pagamento.gatewayId, recarga.pagamento.autenticacaoId, aprovar);
    } catch (e) {
      setErro(e.message);
      setEtapa('autenticacao');
    }
  }

  function tentarNovamente() {
    setRecarga(null);
    setErro('');
    if (modalidade === 'pix') criarPix();
    else setEtapa('cartao');
  }

  // Volta para a tela anterior (o painel) em vez de empilhar uma nova
  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/recarga-online'));

  return (
    <View>
      <Text style={styles.eyebrow}>PAGAMENTO · {MODALIDADES[modalidade].label.toUpperCase()}</Text>
      <Text style={styles.title} accessibilityRole="header">
        Recarga de {formatCurrency(valor)}
      </Text>

      {etapa === 'criando' && (
        <Card style={styles.center}>
          <ActivityIndicator size="large" color={colors.green} />
          <Text style={styles.muted}>Processando...</Text>
        </Card>
      )}

      {etapa === 'falha' && (
        <Card>
          <AlertBox type="error" message={erro} />
          <Button title="Tentar novamente" onPress={tentarNovamente} />
          <Button title="Voltar" variant="outline" onPress={voltar} style={{ marginTop: 12 }} />
        </Card>
      )}

      {etapa === 'pix' && recarga && <PixView recarga={recarga} />}

      {etapa === 'cartao' && (
        <CartaoForm modalidade={modalidade} erro={erro} onSubmit={pagarComCartao} onCancel={voltar} />
      )}

      {etapa === 'autenticacao' && recarga && (
        <Card>
          <Text style={styles.bankTag}>BANCO EMISSOR · AMBIENTE DE TESTE</Text>
          <Text style={styles.panelTitle}>Confirme a compra no débito</Text>
          <Text style={styles.paragraph}>
            Expresso Planalto · {formatCurrency(recarga.valor)} · cartão final {recarga.cartaoFinal}
          </Text>
          <Text style={[styles.muted, { marginBottom: 18 }]}>
            No mundo real, esta etapa (3DS) acontece no app do seu banco ou por código enviado por SMS.
          </Text>
          <AlertBox type="error" message={erro} />
          <Button title="Autorizar pagamento" onPress={() => autenticar(true)} />
          <Button title="Cancelar" variant="outline" onPress={() => autenticar(false)} style={{ marginTop: 12 }} />
        </Card>
      )}

      {etapa === 'aguardando' && (
        <Card style={styles.center}>
          <ActivityIndicator size="large" color={colors.green} />
          <Text style={styles.muted}>Aguardando a confirmação do banco...</Text>
        </Card>
      )}

      {etapa === 'resultado' && recarga && (
        <Resultado recarga={recarga} onRetry={tentarNovamente} onBack={voltar} />
      )}
    </View>
  );
}

function PixView({ recarga }) {
  const [copiado, setCopiado] = useState(false);
  const [simulando, setSimulando] = useState(false);
  const [aviso, setAviso] = useState('');
  const restante = useContagem(recarga.expiraEm);
  const codigo = recarga.pagamento?.pixCopiaECola || '';

  async function copiar() {
    await Clipboard.setStringAsync(codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }

  async function simularPagamento() {
    setSimulando(true);
    setAviso('');
    try {
      await gatewaySimulado.pagarPix(recarga.pagamento.gatewayId);
      setAviso('Pagamento enviado. Aguardando a confirmação...');
    } catch (e) {
      setAviso(e.message);
      setSimulando(false);
    }
  }

  return (
    <Card>
      <View style={styles.pixHeader}>
        <Text style={styles.panelTitle}>Pague com Pix</Text>
        <StatusBadge status="pendente" />
      </View>
      <Text style={styles.paragraph}>Abra o app do seu banco, escolha Pix e leia o QR Code ou use o código copia e cola.</Text>

      <View style={styles.qr}>
        <QRCode value={codigo || 'PIX'} size={190} color={colors.navy} backgroundColor={colors.white} />
      </View>

      <Text style={styles.expira}>
        {restante > 0 ? `Expira em ${formatarTempo(restante)}` : 'Prazo encerrado. Verificando...'}
      </Text>

      <Text style={styles.code} selectable numberOfLines={2}>
        {codigo}
      </Text>
      <Button title={copiado ? 'Código copiado!' : 'Copiar código Pix'} onPress={copiar} />

      <View style={styles.testBox}>
        <Text style={styles.testTitle}>Ambiente de teste</Text>
        <Text style={styles.muted}>Este QR Code é simulado. Use o botão abaixo para fazer o papel do banco.</Text>
        <AlertBox type="success" message={aviso} />
        <Button
          title={simulando ? 'Pagamento enviado' : 'Simular pagamento do Pix'}
          variant="outline"
          disabled={simulando || restante <= 0}
          onPress={simularPagamento}
          style={{ marginTop: 10 }}
        />
      </View>
    </Card>
  );
}

function CartaoForm({ modalidade, erro, onSubmit, onCancel }) {
  const [numero, setNumero] = useState('');
  const [nome, setNome] = useState('');
  const [validade, setValidade] = useState('');
  const [cvv, setCvv] = useState('');
  const [erroLocal, setErroLocal] = useState('');

  function enviar() {
    // Validação antes de chamar o gateway
    const digitos = numero.replace(/\D/g, '');
    if (digitos.length < 13) return setErroLocal('Informe o número completo do cartão.');
    if (!nome.trim()) return setErroLocal('Informe o nome impresso no cartão.');
    if (!/^\d{2}\/\d{2}$/.test(validade)) return setErroLocal('Informe a validade no formato MM/AA.');
    if (!/^\d{3,4}$/.test(cvv)) return setErroLocal('Informe o CVV (3 dígitos no verso).');
    setErroLocal('');
    onSubmit({ numero: digitos, nome: nome.trim(), validade, cvv });
  }

  return (
    <Card>
      <Text style={styles.panelTitle}>Cartão de {MODALIDADES[modalidade].label.toLowerCase()}</Text>
      <AlertBox type="error" message={erroLocal || erro} />
      <Field
        label="Número do cartão"
        placeholder="0000 0000 0000 0000"
        value={numero}
        onChangeText={(t) => setNumero(maskCardNumber(t))}
        keyboardType="number-pad"
        maxLength={23}
      />
      <Field
        label="Nome impresso no cartão"
        placeholder="Como está no cartão"
        value={nome}
        onChangeText={setNome}
        autoCapitalize="characters"
      />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field
          label="Validade"
          placeholder="MM/AA"
          value={validade}
          onChangeText={(t) => setValidade(maskExpiry(t))}
          keyboardType="number-pad"
          maxLength={5}
          style={{ flex: 1 }}
        />
        <Field
          label="CVV"
          placeholder="123"
          value={cvv}
          onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 4))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          style={{ flex: 1 }}
        />
      </View>
      <Button title="Pagar" onPress={enviar} />
      <Button title="Voltar" variant="outline" onPress={onCancel} style={{ marginTop: 12 }} />

      <View style={styles.testBox}>
        <Text style={styles.testTitle}>Cartões de teste</Text>
        <Text style={styles.muted}>4111 1111 1111 1234 → aprovado</Text>
        <Text style={styles.muted}>Final 0000 → recusado pelo emissor</Text>
        <Text style={styles.muted}>Final 1111 → saldo/limite insuficiente</Text>
        <Text style={styles.muted}>Qualquer nome, validade futura e CVV de 3 dígitos.</Text>
      </View>
    </Card>
  );
}

function Resultado({ recarga, onRetry, onBack }) {
  const { balance } = useAuth();
  const aprovado = recarga.status === 'aprovado';
  const titulo = {
    aprovado: 'Recarga aprovada!',
    recusado: 'Pagamento recusado',
    expirado: 'O prazo do Pix acabou',
  }[recarga.status];

  return (
    <Card>
      <View style={styles.pixHeader}>
        <Text style={styles.panelTitle}>{titulo || 'Recarga'}</Text>
        <StatusBadge status={recarga.status} />
      </View>
      {aprovado ? (
        <>
          <AlertBox type="success" message={`${formatCurrency(recarga.valor)} foram creditados no seu Cartão Cidadão.`} />
          <Text style={styles.paragraph}>Novo saldo: {formatCurrency(balance)}</Text>
        </>
      ) : (
        <AlertBox type="error" message={recarga.motivoRecusa || 'O pagamento não foi concluído.'} />
      )}
      {!aprovado && (
        <Button
          title={recarga.modalidade === 'pix' ? 'Gerar novo Pix' : 'Tentar com outro cartão'}
          onPress={onRetry}
          style={{ marginBottom: 12 }}
        />
      )}
      <Button title="Voltar para minha conta" variant={aprovado ? 'primary' : 'outline'} onPress={onBack} />
    </Card>
  );
}

// Segundos que faltam até "expiraEm", atualizando a cada segundo
function useContagem(expiraEm) {
  const calcular = useCallback(
    () => (expiraEm ? Math.max(0, Math.round((new Date(expiraEm) - Date.now()) / 1000)) : 0),
    [expiraEm]
  );
  const [restante, setRestante] = useState(calcular);
  useEffect(() => {
    const timer = setInterval(() => setRestante(calcular()), 1000);
    return () => clearInterval(timer);
  }, [calcular]);
  return restante;
}

const formatarTempo = (segundos) =>
  `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;

const styles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.bodyExtra, fontSize: 11, letterSpacing: 1.8, color: colors.eyebrowLight },
  title: { fontFamily: fonts.display, fontSize: 27, color: colors.white, marginBottom: 20 },
  center: { alignItems: 'center', gap: 14, paddingVertical: 36 },
  panelTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.navy, marginBottom: 12, flexShrink: 1 },
  paragraph: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.ink, marginBottom: 12 },
  muted: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 21, color: colors.muted },
  pixHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  qr: {
    alignSelf: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.white,
    marginVertical: 8,
  },
  expira: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.green, textAlign: 'center', marginBottom: 14 },
  code: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.muted,
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  testBox: {
    marginTop: 22,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#9ADBD6',
    backgroundColor: '#F6FCFB',
    gap: 4,
  },
  testTitle: { fontFamily: fonts.bodyExtra, fontSize: 13, color: colors.green, marginBottom: 4 },
  bankTag: { fontFamily: fonts.bodyExtra, fontSize: 11, letterSpacing: 1.5, color: colors.muted, marginBottom: 8 },
});
