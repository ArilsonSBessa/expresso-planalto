import { useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../components/Screen';
import { AlertBox, Button, Card, Field } from '../components/ui';
import { colors, fonts } from '../theme';
import { api } from '../services/api';
import { isValidCpf, isValidEmail, maskCpf } from '../utils/format';

const EMPTY_FORM = { fullName: '', cpf: '', email: '', password: '', confirmPassword: '' };
const MIN_PASSWORD = 6;

// Cadastro (cadastro.html) — agora cria a conta de verdade na API.
export default function CadastroScreen() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const refs = {
    cpf: useRef(null),
    email: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  const update = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  const showError = (message) => setAlert({ type: 'error', message });

  async function handleRegistration() {
    // Valida tudo antes de enviar (required, type="email" e minlength="6" do site)
    if (!form.fullName.trim()) return showError('Informe seu nome completo.');
    if (!isValidCpf(form.cpf)) return showError('CPF inválido. Confira os números.');
    if (!isValidEmail(form.email)) return showError('Informe um e-mail válido.');
    if (form.password.length < MIN_PASSWORD) return showError(`A senha precisa ter no mínimo ${MIN_PASSWORD} caracteres.`);
    if (form.password !== form.confirmPassword) return showError('As senhas não coincidem.');

    setLoading(true);
    try {
      await api.cadastrar({ nome: form.fullName.trim(), cpf: form.cpf, email: form.email.trim(), senha: form.password });
      setAlert({ type: 'success', message: 'Cadastro criado com sucesso! Você já pode entrar na Área do Usuário.' });
      setForm(EMPTY_FORM);
    } catch (erro) {
      showError(erro.message);
    } finally {
      setLoading(false);
    }
    return undefined;
  }

  return (
    <Screen maxWidth={560}>
      <Card style={styles.card}>
        <Text style={styles.title} accessibilityRole="header">
          Crie sua conta
        </Text>
        <Text style={styles.intro}>Cadastre seus dados para acompanhar e recarregar seu passe.</Text>

        <Field
          label="Nome completo"
          placeholder="Digite seu nome completo"
          value={form.fullName}
          onChangeText={update('fullName')}
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          returnKeyType="next"
          onSubmitEditing={() => refs.cpf.current?.focus()}
        />
        <Field
          ref={refs.cpf}
          label="CPF"
          placeholder="000.000.000-00"
          value={form.cpf}
          onChangeText={(text) => update('cpf')(maskCpf(text))}
          keyboardType="number-pad"
          maxLength={14}
          returnKeyType="next"
          onSubmitEditing={() => refs.email.current?.focus()}
        />
        <Field
          ref={refs.email}
          label="E-mail"
          placeholder="voce@exemplo.com"
          value={form.email}
          onChangeText={update('email')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => refs.password.current?.focus()}
        />
        <Field
          ref={refs.password}
          label="Senha"
          placeholder="Mínimo de 6 caracteres"
          value={form.password}
          onChangeText={update('password')}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          onSubmitEditing={() => refs.confirmPassword.current?.focus()}
        />
        <Field
          ref={refs.confirmPassword}
          label="Confirme sua senha"
          placeholder="Repita sua senha"
          value={form.confirmPassword}
          onChangeText={update('confirmPassword')}
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleRegistration}
        />

        <AlertBox type={alert?.type} message={alert?.message} />
        <Button title={loading ? 'Criando...' : 'Criar cadastro'} onPress={handleRegistration} disabled={loading} />
        <Button
          title="Voltar para entrar"
          variant="outline"
          onPress={() => router.navigate('/recarga-online')}
          style={{ marginTop: 12 }}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 30 },
  title: { fontFamily: fonts.displayExtra, fontSize: 27, color: colors.navy, textAlign: 'center' },
  intro: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 24,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
});
