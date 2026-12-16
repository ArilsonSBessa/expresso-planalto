import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, useRouter } from 'expo-router';
import Screen from '../components/Screen';
import { AlertBox, Button, Card, Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { colors, fonts } from '../theme';
import { brToIso, dateToBr, formatCurrency, maskDate, STATUS } from '../utils/format';

const CORES = { pix: colors.lime, debito: colors.green, credito: colors.navy };
const NOMES_MODALIDADE = { pix: 'Pix', debito: 'Débito', credito: 'Crédito' };
const ORDEM_STATUS = ['aprovado', 'recusado', 'pendente', 'expirado', 'estornado'];

const pct = (n) => (n === null || n === undefined ? '—' : `${String(n).replace('.', ',')}%`);
const dois = (n) => String(n).padStart(2, '0');

// "14/12/2026" + 1 -> "15/12/2026"
function somarDias(dataBr, dias) {
  const iso = brToIso(dataBr);
  if (!iso) return dataBr;
  const [ano, mes, dia] = iso.split('-').map(Number);
  return dateToBr(new Date(ano, mes - 1, dia + dias));
}

// Relatório diário de recargas para a empresa — só para o perfil administrador
export default function RelatorioDiarioScreen() {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn || !isAdmin) return <Redirect href="/recarga-online" />;
  return (
    <Screen maxWidth={720}>
      <RelatorioDiario />
    </Screen>
  );
}

function RelatorioDiario() {
  const router = useRouter();
  const [hoje] = useState(() => dateToBr(new Date()));
  const [data, setData] = useState(hoje);
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const gerar = useCallback(
    async (dataBr) => {
      // Valida antes de consultar
      const iso = brToIso(dataBr);
      if (!iso) return setErro('Use uma data válida no formato DD/MM/AAAA.');
      if (iso > brToIso(hoje)) return setErro('A data não pode ser no futuro.');

      setErro('');
      setAviso('');
      setCarregando(true);
      try {
        setDados(await api.relatorioDiario(iso));
      } catch (e) {
        setErro(e.message);
      } finally {
        setCarregando(false);
      }
      return undefined;
    },
    [hoje]
  );

  useEffect(() => {
    gerar(hoje);
  }, [gerar, hoje]);

  function irPara(novaData) {
    setData(novaData);
    gerar(novaData);
  }

  async function exportarCsv() {
    if (!dados) return;
    setAviso('');
    try {
      const csv = await api.relatorioDiarioCsv(dados.data);
      const nomeArquivo = `recargas_${dados.data}.csv`;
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

  const ehHoje = brToIso(data) === brToIso(hoje);
  const maiorHora = dados ? Math.max(0, ...dados.porHora.map((h) => h.total)) : 0;

  return (
    <View>
      <Text style={styles.eyebrow}>ADMINISTRAÇÃO</Text>
      <Text style={styles.title} accessibilityRole="header">
        Relatório diário de recargas
      </Text>

      <Card style={{ marginBottom: 22 }}>
        <View style={styles.navegacao}>
          <Chip label="‹ Dia anterior" onPress={() => irPara(somarDias(data, -1))} />
          <Chip label="Hoje" ativo={ehHoje} onPress={() => irPara(hoje)} />
          <Chip label="Próximo dia ›" disabled={ehHoje} onPress={() => irPara(somarDias(data, 1))} />
        </View>
        <Field
          label="Data"
          placeholder="DD/MM/AAAA"
          value={data}
          onChangeText={(t) => setData(maskDate(t))}
          keyboardType="number-pad"
          maxLength={10}
        />
        <AlertBox type="error" message={erro} />
        <Button title={carregando ? 'Gerando...' : 'Gerar relatório'} onPress={() => gerar(data)} disabled={carregando} />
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
            <Text style={styles.totalLabel}>
              Entradas em {dados.data.split('-').reverse().join('/')}
            </Text>
            <Text style={styles.totalValor}>{formatCurrency(dados.totalGeral)}</Text>
            <View style={styles.totalLinha}>
              <Resumo label="Aprovadas" valor={String(dados.quantidadeTotal)} />
              <Resumo label="Ticket médio" valor={formatCurrency(dados.ticketMedioGeral)} />
              <Resumo label="Aprovação" valor={pct(dados.taxaAprovacaoGeral)} />
            </View>
          </LinearGradient>

          <Text style={styles.secao}>Por modalidade</Text>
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
                <Metrica label="Aprovadas" valor={String(m.quantidade)} />
                <Metrica label="% do total" valor={pct(m.percentual)} />
                <Metrica label="Ticket médio" valor={formatCurrency(m.ticketMedio)} />
                <Metrica label="Taxa de aprovação" valor={pct(m.taxaAprovacao)} />
              </View>
            </Card>
          ))}

          <Text style={styles.secao}>Situação das tentativas</Text>
          <Card style={styles.blocoCard}>
            <Text style={styles.ajuda}>{dados.totalTentativas} tentativa(s) de recarga criadas no dia</Text>
            <View style={styles.statusGrade}>
              {ORDEM_STATUS.map((s) => (
                <View key={s} style={[styles.statusItem, { backgroundColor: STATUS[s].bg }]}>
                  <Text style={[styles.statusQtd, { color: STATUS[s].color }]}>{dados.porStatus[s] || 0}</Text>
                  <Text style={[styles.statusNome, { color: STATUS[s].color }]}>{STATUS[s].label}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Text style={styles.secao}>Entradas por horário</Text>
          <Card style={styles.blocoCard}>
            {dados.porHora.length === 0 ? (
              <Text style={styles.vazio}>Nenhuma recarga aprovada nesta data.</Text>
            ) : (
              dados.porHora.map((h) => (
                <View key={h.hora} style={styles.horaLinha}>
                  <Text style={styles.horaRotulo}>{dois(h.hora)}h</Text>
                  <View style={styles.horaBarraFundo}>
                    <View
                      style={[styles.horaBarra, { width: `${maiorHora ? Math.max(4, (h.total / maiorHora) * 100) : 0}%` }]}
                    />
                  </View>
                  <Text style={styles.horaValor}>
                    {formatCurrency(h.total)} · {h.quantidade}
                  </Text>
                </View>
              ))
            )}
          </Card>

          <Text style={styles.secao}>Recargas do dia</Text>
          <Card style={styles.blocoCard}>
            {dados.recargas.length === 0 ? (
              <Text style={styles.vazio}>Nenhuma recarga nesta data.</Text>
            ) : (
              dados.recargas.map((r, i) => (
                <View key={r.id} style={[styles.item, i > 0 && styles.itemBorda]}>
                  <View style={styles.itemEsquerda}>
                    <Text style={styles.itemUsuario}>{r.usuario}</Text>
                    <Text style={styles.itemDetalhe}>
                      {r.hora} · {NOMES_MODALIDADE[r.modalidade]}
                      {r.cartaoFinal ? ` •••• ${r.cartaoFinal}` : ''}
                      {r.cpf ? ` · CPF ${r.cpf}` : ''}
                    </Text>
                    {!!r.motivoRecusa && <Text style={styles.itemMotivo}>{r.motivoRecusa}</Text>}
                  </View>
                  <View style={styles.itemDireita}>
                    <Text style={styles.itemValor}>{formatCurrency(r.valor)}</Text>
                    <View style={[styles.selo, { backgroundColor: STATUS[r.status]?.bg }]}>
                      <Text style={[styles.seloTexto, { color: STATUS[r.status]?.color }]}>
                        {STATUS[r.status]?.label || r.status}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            )}
            {dados.listaLimitada && (
              <Text style={styles.ajuda}>Mostrando as 500 primeiras recargas. Exporte o CSV para ver a lista do dia.</Text>
            )}
          </Card>

          <AlertBox type="error" message={aviso} />
          <Button title="Exportar CSV (Excel)" onPress={exportarCsv} style={{ marginTop: 4 }} />
          <Button
            title="Relatório por período"
            variant="outline"
            onPress={() => router.push('/relatorio')}
            style={{ marginTop: 12 }}
          />
          <Button
            title="Voltar para minha conta"
            variant="outline"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/recarga-online'))}
            style={{ marginTop: 12 }}
          />
          <Text style={styles.nota}>
            Entradas = recargas aprovadas, pela hora do pagamento (horário de Brasília). Situação das tentativas considera
            todas as recargas criadas no dia.
          </Text>
        </>
      )}
    </View>
  );
}

function Chip({ label, onPress, ativo, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo, disabled }}
      style={({ pressed }) => [
        styles.chip,
        ativo && styles.chipAtivo,
        disabled && { opacity: 0.4 },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.chipTexto, ativo && { color: colors.white }]}>{label}</Text>
    </Pressable>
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
  secao: { fontFamily: fonts.display, fontSize: 20, color: colors.white, marginTop: 8, marginBottom: 12 },

  navegacao: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#9ADBD6',
    backgroundColor: '#F0FAF9',
  },
  chipAtivo: { backgroundColor: colors.green, borderColor: colors.green },
  chipTexto: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.green },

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

  blocoCard: { marginBottom: 18 },
  ajuda: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginBottom: 12 },
  vazio: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, textAlign: 'center', paddingVertical: 8 },

  statusGrade: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusItem: { flexGrow: 1, minWidth: 100, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14 },
  statusQtd: { fontFamily: fonts.bodyExtra, fontSize: 22 },
  statusNome: { fontFamily: fonts.bodyBold, fontSize: 12.5, marginTop: 2 },

  horaLinha: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  horaRotulo: { width: 34, fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.ink },
  horaBarraFundo: { flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.paper, overflow: 'hidden' },
  horaBarra: { height: 10, borderRadius: 5, backgroundColor: colors.green },
  horaValor: { minWidth: 110, textAlign: 'right', fontFamily: fonts.bodySemi, fontSize: 13, color: colors.ink },

  item: { flexDirection: 'row', gap: 12, paddingVertical: 12 },
  itemBorda: { borderTopWidth: 1, borderTopColor: colors.line },
  itemEsquerda: { flex: 1 },
  itemUsuario: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.ink },
  itemDetalhe: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, marginTop: 3 },
  itemMotivo: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.errorText, marginTop: 3 },
  itemDireita: { alignItems: 'flex-end', gap: 6 },
  itemValor: { fontFamily: fonts.bodyExtra, fontSize: 15.5, color: colors.ink },
  selo: { borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  seloTexto: { fontFamily: fonts.bodyBold, fontSize: 11.5 },

  nota: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 19, color: '#C6F0EC', marginTop: 16, textAlign: 'center' },
});
