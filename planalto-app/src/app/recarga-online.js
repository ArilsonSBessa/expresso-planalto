import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import Screen from '../components/Screen';
import { AlertBox, Button, Card, Field } from '../components/ui';
import { ModalidadePicker, RecargaItem } from '../components/recarga';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors, fonts } from '../theme';
import { formatCurrency, maskCitizenCard, maskCpf, parseCurrency } from '../utils/format';

const PRESETS = [20, 50, 100, 150];
const MIN_RECHARGE = 5; // mesmo min="5" do input do site
const MAX_RECHARGE = 500; // mesmo limite da API

// Recarga Online: login -> painel com saldo, nova recarga (Pix/Débito/Crédito) e extrato
export default function RecargaScreen() {
  const { isLoggedIn } = useAuth();
  return <Screen maxWidth={560}>{isLoggedIn ? <Dashboard /> : <LoginView />}</Screen>;
}

function LoginView() {
  const router = useRouter();
  const { login } = useAuth();
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  async function handleLogin() {
    // Validação antes da lógica principal
    if (cpf.replace(/\D/g, '').length !== 11) return setError('Informe o CPF do titular com 11 dígitos.');
    if (!password) return setError('Informe sua senha.');

    setError('');
    setLoading(true);
    try {
      await login(cpf, password);
    } catch (erro) {
      setError(erro.message);
      setLoading(false);
    }
  }

  return (
    <Card style={styles.authCard}>
      <Text style={styles.authTitle} accessibilityRole="header">
        Área do Usuário
      </Text>
      <AlertBox type="error" message={error} />
      <Field
        label="CPF do Titular"
        placeholder="000.000.000-00"
        value={cpf}
        onChangeText={(text) => setCpf(maskCpf(text))}
        keyboardType="number-pad"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        maxLength={14}
      />
      <Field
        ref={passwordRef}
        label="Senha"
        placeholder="••••••••"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        returnKeyType="go"
        onSubmitEditing={handleLogin}
      />
      <Button title={loading ? 'Entrando...' : 'Entrar'} onPress={handleLogin} disabled={loading} />
      <Button title="Cadastrar" variant="outline" onPress={() => router.navigate('/cadastro')} style={{ marginTop: 12 }} />
    </Card>
  );
}

function Dashboard() {
  const router = useRouter();
  const { user, balance, isAdmin, logout, refreshUser } = useAuth();
  const [selected, setSelected] = useState(null);
  const [amountText, setAmountText] = useState('');
  const [modalidade, setModalidade] = useState('pix');
  const [error, setError] = useState('');
  const [recargas, setRecargas] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  // Sempre que a tela volta a aparecer (ex.: depois do pagamento), atualiza saldo e extrato
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      // Ao voltar do pagamento, começa uma recarga nova do zero
      setSelected(null);
      setAmountText('');
      setLoadingList(true);
      Promise.all([refreshUser(), api.minhasRecargas(5)])
        .then(([, dados]) => ativo && setRecargas(dados.recargas))
        .catch((erro) => ativo && setError(erro.message))
        .finally(() => ativo && setLoadingList(false));
      return () => {
        ativo = false;
      };
    }, [refreshUser])
  );

  function selectPreset(value) {
    setSelected(value);
    setAmountText(String(value));
    setError('');
  }

  function handleAmountChange(text) {
    setAmountText(text.replace(/[^\d.,]/g, ''));
    setSelected(null);
  }

  function handleContinue() {
    const amount = parseCurrency(amountText);
    if (!amountText.trim()) return setError('Selecione ou digite um valor de recarga.');
    if (Number.isNaN(amount)) return setError('Valor inválido. Use, por exemplo, 35,00.');
    if (amount < MIN_RECHARGE) return setError(`O valor mínimo de recarga é ${formatCurrency(MIN_RECHARGE)}.`);
    if (amount > MAX_RECHARGE) return setError(`O valor máximo de recarga é ${formatCurrency(MAX_RECHARGE)}.`);

    setError('');
    router.push({ pathname: '/pagamento', params: { valor: String(amount), modalidade } });
  }

  return (
    <View>
      <View style={styles.dashHeading}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>ÁREA DO USUÁRIO</Text>
          <Text style={styles.dashTitle} accessibilityRole="header" numberOfLines={1}>
            Olá, {user?.nome?.split(' ')[0]}
          </Text>
        </View>
        <Pressable
          onPress={logout}
          accessibilityRole="button"
          style={({ pressed }) => [styles.logout, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.logoutText}>Sair  ↗</Text>
        </Pressable>
      </View>

      <LinearGradient
        colors={[colors.navy, colors.green]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.balanceCard}
      >
        <Text style={styles.balanceLabel}>Saldo Atual</Text>
        <Text style={styles.balanceAmount} accessibilityLiveRegion="polite">
          {formatCurrency(balance)}
        </Text>
        <Text style={[styles.balanceLabel, { marginTop: 22 }]}>Cartão Cidadão</Text>
        <Text style={styles.cardNumber}>{maskCitizenCard(user?.cartaoNumero)}</Text>
      </LinearGradient>

      {isAdmin && (
        <>
          <Button
            title="Relatório diário de recargas"
            onPress={() => router.push('/relatorio-diario')}
            style={{ marginBottom: 12 }}
          />
          <Button
            title="Relatório de entradas por modalidade"
            variant="outline"
            onPress={() => router.push('/relatorio')}
            style={{ marginBottom: 22 }}
          />
        </>
      )}

      <Card style={styles.panel}>
        <Text style={styles.panelTitle}>Nova Recarga</Text>
        <AlertBox type="error" message={error} />

        <Text style={styles.label}>Selecione um valor de recarga</Text>
        <View style={styles.presets}>
          {PRESETS.map((value) => {
            const active = selected === value;
            return (
              <Pressable
                key={value}
                onPress={() => selectPreset(value)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [styles.preset, active && styles.presetActive, pressed && { opacity: 0.85 }]}
              >
                <Text style={[styles.presetText, active && { color: colors.white }]}>R$ {value}</Text>
              </Pressable>
            );
          })}
        </View>

        <Field
          label="Outro Valor (R$)"
          placeholder="Ex: 35,00"
          value={amountText}
          onChangeText={handleAmountChange}
          keyboardType="decimal-pad"
          returnKeyType="done"
        />

        <Text style={styles.label}>Forma de pagamento</Text>
        <ModalidadePicker value={modalidade} onChange={setModalidade} />

        <Button title="Continuar para o pagamento" onPress={handleContinue} />
      </Card>

      <Card style={[styles.panel, { marginTop: 22 }]}>
        <Text style={styles.panelTitle}>Minhas recargas</Text>
        {loadingList ? (
          <ActivityIndicator color={colors.green} style={{ marginVertical: 12 }} />
        ) : recargas.length ? (
          recargas.map((recarga) => <RecargaItem key={recarga.id} recarga={recarga} />)
        ) : (
          <Text style={styles.empty}>Você ainda não fez nenhuma recarga.</Text>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  authCard: { paddingVertical: 30 },
  authTitle: {
    fontFamily: fonts.displayExtra,
    fontSize: 27,
    color: colors.navy,
    textAlign: 'center',
    marginBottom: 22,
  },

  dashHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 },
  eyebrow: { fontFamily: fonts.bodyExtra, fontSize: 11, letterSpacing: 1.8, color: colors.eyebrowLight },
  dashTitle: { fontFamily: fonts.display, fontSize: 27, color: colors.white },
  logout: {
    backgroundColor: '#E5F7F6',
    borderWidth: 1,
    borderColor: 'rgba(53,197,190,0.55)',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  logoutText: { fontFamily: fonts.bodyExtra, fontSize: 15, color: colors.navy },

  balanceCard: {
    borderRadius: 18,
    paddingVertical: 28,
    paddingHorizontal: 26,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(53,197,190,0.25)',
  },
  balanceLabel: { fontFamily: fonts.body, fontSize: 14, color: '#D3EEEC' },
  balanceAmount: { fontFamily: fonts.bodyBold, fontSize: 34, color: colors.white, marginTop: 6 },
  cardNumber: {
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 17,
    letterSpacing: 2,
    color: colors.white,
    marginTop: 6,
  },

  panel: { padding: 26 },
  panelTitle: { fontFamily: fonts.display, fontSize: 22, color: colors.navy, marginBottom: 18 },
  label: { fontFamily: fonts.bodyBold, fontSize: 13.8, color: colors.label, marginBottom: 10 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  preset: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 48,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#9ADBD6',
    backgroundColor: '#F0FAF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetActive: { backgroundColor: colors.green, borderColor: colors.green },
  presetText: { fontFamily: fonts.bodyExtra, fontSize: 16, color: colors.green },
  empty: { fontFamily: fonts.body, fontSize: 14.5, color: colors.muted },
});
