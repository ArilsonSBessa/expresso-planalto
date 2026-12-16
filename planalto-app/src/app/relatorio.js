import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, useRouter } from 'expo-router';
import Screen from '../components/Screen';
import { AlertBox, Button, Card, Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors, fonts } from '../theme';
import { brToIso, dateToBr, formatCurrency, maskDate } from '../utils/format';

const CORES = { pix: colors.lime, debito: colors.green, credito: colors.navy };

// Atalhos de período
function periodoRapido(tipo) {
  const hoje = new Date();
  const dias = (n) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - n);
  switch (tipo) {
    case 'hoje':
      return [hoje, hoje];
    case '7dias':
      return [dias(6), hoje];
    case '30dias':
      return [dias(29), hoje];
    default: // mês atual
      return [new Date(hoje.getFullYear(), hoje.getMonth(), 1), hoje];
  }
}

const ATALHOS = [
  { key: 'hoje', label: 'Hoje' },
  { key: '7dias', label: '7 dias' },
  { key: 'mes', label: 'Este mês' },
  { key: '30dias', label: '30 dias' },
];

// Relatório de entradas por modalidade — só para o perfil administrador
export default function RelatorioScreen() {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn || !isAdmin) return <Redirect href="/recarga-online" />;
  return (
    <Screen maxWidth={720}>
      <Relatorio />
    </Screen>
  );
}

function Relatorio() {
  const router = useRouter();
  const [inicial] = useState(() => periodoRapido('mes'));
  const [inicio, setInicio] = useState(dateToBr(inicial[0]));
  const [fim, setFim] = useState(dateToBr(inicial[1]));
  const [atalho, setAtalho] = useState('mes');
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const gerar = useCallback(async (dataInicio, dataFim) => {
    // Valida antes de consultar
    const isoInicio = brToIso(dataInicio);
    const isoFim = brToIso(dataFim);
    if (!isoInicio || !isoFim) return setErro('Use datas válidas no formato DD/MM/AAAA.');
    if (isoInicio > isoFim) return setErro('A data inicial não pode ser depois da data final.');

    setErro('');
    setAviso('');
    setCarregando(true);
    try {
      setDados(await api.relatorio(isoInicio, isoFim));
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
    return undefined;
  }, []);

  useEffect(() => {
    gerar(dateToBr(inicial[0]), dateToBr(inicial[1]));
  }, [gerar, inicial]);

  function usarAtalho(key) {
    const [a, b] = periodoRapido(key);
    setAtalho(key);
    setInicio(dateToBr(a));
    setFim(dateToBr(b));
    gerar(dateToBr(a), dateToBr(b));
  }

  async function exportarCsv() {
    if (!dados) return;
    setAviso('');
    try {
      const { inicio: a, fim: b } = dados.periodo;
      const csv = await api.relatorioCsv(a, b);
      const nomeArquivo = `entradas_${a}_a_${b}.csv`;
      if (Platform.OS === 'web') {
        // Navegador: baixa o arquivo
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = nomeArquivo;
        link.click();
        URL.revokeObjectURL(url);
      } else {
        // Celular: abre o compartilhar (WhatsApp, e-mail, Drive...)
        await Share.share({ title: nomeArquivo, message: csv });
      }
    } catch (e) {
      setAviso(e.message);
    }
  }

  return (
    <View>
      <Text style={styles.eyebrow}>ADMINISTRAÇÃO</Text>
      <Text style={styles.title} accessibilityRole="header">
        Entradas por modalidade
      </Text>

      <Card style={{ marginBottom: 22 }}>
        <View style={styles.atalhos}>
          {ATALHOS.map((a) => {
            const ativo = atalho === a.key;
            return (
              <Pressable
                key={a.key}
                onPress={() => usarAtalho(a.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                style={({ pressed }) => [styles.atalho, ativo && styles.atalhoAtivo, pressed && { opacity: 0.85 }]}
              >
                <Text style={[styles.atalhoTexto, ativo && { color: colors.white }]}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Field
            label="De"
            placeholder="DD/MM/AAAA"
            value={inicio}
            onChangeText={(t) => {
              setInicio(maskDate(t));
              setAtalho(null);
            }}
            keyboardType="number-pad"
            maxLength={10}
            style={{ flex: 1 }}
          />
          <Field
            label="Até"
            placeholder="DD/MM/AAAA"
            value={fim}
            onChangeText={(t) => {
              setFim(maskDate(t));
              setAtalho(null);
            }}
            keyboardType="number-pad"
            maxLength={10}
            style={{ flex: 1 }}
          />
        </View>
        <AlertBox type="error" message={erro} />
        <Button title={carregando ? 'Gerando...' : 'Gerar relatório'} onPress={() => gerar(inicio, fim)} disabled={carregando} />
      </Card>

      {carregando && !dados && <ActivityIndicator size="large" color={colors.white} />}

      {dados && (
        <>
          <LinearGradient
            colors={[colors.navy, colors.green]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.totalCard}
          >
            <Text style={styles.totalLabel}>Total de entradas no período</Text>
            <Text style={styles.totalValor}>{formatCurrency(dados.totalGeral)}</Text>
            <View style={styles.totalLinha}>
              <Resumo label="Recargas aprovadas" valor={String(dados.quantidadeTotal)} />
              <Resumo label="Ticket médio" valor={formatCurrency(dados.ticketMedioGeral)} />
            </View>
          </LinearGradient>

          {dados.porModalidade.map((m) => (
            <Card key={m.modalidade} style={styles.modalidadeCard}>
              <View style={styles.modalidadeTopo}>
                <View style={[styles.bolinha, { backgroundColor: CORES[m.modalidade] }]} />
                <Text style={styles.modalidadeNome}>{m.nome}</Text>
                <Text style={styles.modalidadeTotal}>{formatCurrency(m.total)}</Text>
              </View>

              <View style={styles.barraFundo} accessibilityLabel={`${m.percentual}% do total`}>
                <View style={[styles.barra, { width: `${m.percentual}%`, backgroundColor: CORES[m.modalidade] }]} />
              </View>

              <View style={styles.metricas}>
                <Metrica label="% do total" valor={`${String(m.percentual).replace('.', ',')}%`} />
                <Metrica label="Aprovadas" valor={String(m.quantidade)} />
                <Metrica label="Ticket médio" valor={formatCurrency(m.ticketMedio)} />
                <Metrica
                  label="Taxa de aprovação"
                  valor={m.taxaAprovacao === null ? '—' : `${String(m.taxaAprovacao).replace('.', ',')}%`}
                />
              </View>
              {m.tentativas > 0 && (
                <Text style={styles.tentativas}>
                  {m.tentativas} tentativa(s) no período
                  {m.porStatus.recusado ? ` · ${m.porStatus.recusado} recusada(s)` : ''}
                  {m.porStatus.expirado ? ` · ${m.porStatus.expirado} expirada(s)` : ''}
                  {m.porStatus.pendente ? ` · ${m.porStatus.pendente} pendente(s)` : ''}
                </Text>
              )}
            </Card>
          ))}

          <AlertBox type="error" message={aviso} />
          <Button title="Exportar CSV (Excel)" onPress={exportarCsv} style={{ marginTop: 4 }} />
          <Button
            title="Voltar para minha conta"
            variant="outline"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/recarga-online'))}
            style={{ marginTop: 12 }}
          />
          <Text style={styles.nota}>
            Entradas = recargas aprovadas, pela data do pagamento. Taxa de aprovação considera todas as tentativas
            criadas no período.
          </Text>
        </>
      )}
    </View>
  );
}

function Resumo({ label, valor }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.totalLabel}>{label}</Text>
      <Text style={styles.resumoValor}>{valor}</Text>
    </View>
  );
}

function Metrica({ label, valor }) {
  return (
    <View style={styles.metrica}>
      <Text style={styles.metricaLabel}>{label}</Text>
      <Text style={styles.metricaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontFamily: fonts.bodyExtra, fontSize: 11, letterSpacing: 1.8, color: colors.eyebrowLight },
  title: { fontFamily: fonts.display, fontSize: 27, color: colors.white, marginBottom: 20 },

  atalhos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  atalho: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#9ADBD6',
    backgroundColor: '#F0FAF9',
  },
  atalhoAtivo: { backgroundColor: colors.green, borderColor: colors.green },
  atalhoTexto: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.green },

  totalCard: { borderRadius: 18, padding: 26, marginBottom: 18 },
  totalLabel: { fontFamily: fonts.body, fontSize: 13.5, color: '#D3EEEC' },
  totalValor: { fontFamily: fonts.bodyBold, fontSize: 34, color: colors.white, marginTop: 6, marginBottom: 18 },
  totalLinha: { flexDirection: 'row', gap: 16 },
  resumoValor: { fontFamily: fonts.bodyExtra, fontSize: 18, color: colors.white, marginTop: 4 },

  modalidadeCard: { marginBottom: 14 },
  modalidadeTopo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  bolinha: { width: 12, height: 12, borderRadius: 6 },
  modalidadeNome: { flex: 1, fontFamily: fonts.display, fontSize: 20, color: colors.navy },
  modalidadeTotal: { fontFamily: fonts.bodyExtra, fontSize: 19, color: colors.ink },
  barraFundo: { height: 10, borderRadius: 5, backgroundColor: colors.paper, overflow: 'hidden', marginBottom: 14 },
  barra: { height: 10, borderRadius: 5 },
  metricas: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
  metrica: { width: '50%' },
  metricaLabel: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted },
  metricaValor: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.ink, marginTop: 2 },
  tentativas: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, marginTop: 12 },
  nota: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: '#C6F0EC', marginTop: 16, textAlign: 'center' },
});
