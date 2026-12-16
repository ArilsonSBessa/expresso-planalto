import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { MODALIDADES, STATUS, formatCurrency, formatDateTime } from '../utils/format';

// Três botões: Pix / Débito / Crédito
export function ModalidadePicker({ value, onChange }) {
  return (
    <View style={styles.modalidades} accessibilityRole="radiogroup">
      {Object.entries(MODALIDADES).map(([key, info]) => {
        const active = value === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [styles.modalidade, active && styles.modalidadeActive, pressed && { opacity: 0.85 }]}
          >
            <Text style={[styles.modalidadeLabel, active && { color: colors.white }]}>{info.label}</Text>
            <Text style={[styles.modalidadeDesc, active && { color: '#D3EEEC' }]}>{info.description}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatusBadge({ status }) {
  const info = STATUS[status] || STATUS.pendente;
  return (
    <View style={[styles.badge, { backgroundColor: info.bg }]}>
      <Text style={[styles.badgeText, { color: info.color }]}>{info.label}</Text>
    </View>
  );
}

// Linha do extrato "Minhas recargas"
export function RecargaItem({ recarga }) {
  const modalidade = MODALIDADES[recarga.modalidade]?.label || recarga.modalidade;
  const detalhe = recarga.cartaoFinal ? `${modalidade} •••• ${recarga.cartaoFinal}` : modalidade;
  return (
    <View style={styles.item}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemValor}>{formatCurrency(recarga.valor)}</Text>
        <Text style={styles.itemDetalhe}>
          {detalhe} · {formatDateTime(recarga.pagoEm || recarga.criadoEm)}
        </Text>
        {recarga.motivoRecusa ? <Text style={styles.itemMotivo}>{recarga.motivoRecusa}</Text> : null}
      </View>
      <StatusBadge status={recarga.status} />
    </View>
  );
}

const styles = StyleSheet.create({
  modalidades: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  modalidade: {
    flex: 1,
    minHeight: 72,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#9ADBD6',
    backgroundColor: '#F0FAF9',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  modalidadeActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  modalidadeLabel: { fontFamily: fonts.bodyExtra, fontSize: 16, color: colors.green },
  modalidadeDesc: { fontFamily: fonts.body, fontSize: 11.5, color: colors.muted, textAlign: 'center', marginTop: 4 },

  badge: { borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10, alignSelf: 'flex-start' },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 12 },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  itemValor: { fontFamily: fonts.bodyExtra, fontSize: 16, color: colors.ink },
  itemDetalhe: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 2 },
  itemMotivo: { fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.errorText, marginTop: 4 },
});
