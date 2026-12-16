import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Screen from '../components/Screen';
import { colors, fonts, shadow } from '../theme';
import { CONTACT, callPhone, openEmail, openWhatsApp } from '../utils/contact';

const OPTIONS = [
  {
    icon: '◉',
    iconBg: '#D9F5EC',
    iconColor: '#087F62',
    eyebrow: 'Atendimento rápido',
    title: 'Converse pelo WhatsApp',
    text: 'Fale diretamente com nossa equipe para tirar dúvidas e receber orientações.',
    button: 'Abrir WhatsApp',
    onPress: openWhatsApp,
  },
  {
    icon: '✉',
    iconBg: '#DFF4F7',
    iconColor: colors.green,
    eyebrow: 'Envie sua mensagem',
    title: 'Entre em contato por e-mail',
    text: 'Envie sugestões, dúvidas ou solicitações para nossa equipe de atendimento.',
    button: 'Enviar e-mail',
    onPress: openEmail,
  },
  {
    icon: '☎',
    iconBg: '#E9F0F8',
    iconColor: colors.navy,
    eyebrow: 'Fale com a ouvidoria',
    title: 'Atendimento por telefone',
    text: 'Se preferir, ligue gratuitamente para registrar sua solicitação.',
    button: CONTACT.phoneLabel,
    onPress: callPhone,
  },
  {
    icon: '◷',
    iconBg: '#E4F6F3',
    iconColor: colors.green,
    eyebrow: 'Quando estamos disponíveis',
    title: 'Horário de atendimento',
    text: 'Segunda a sexta-feira, das 08h00 às 17h45.',
    note: 'Nossa equipe está pronta para ajudar.',
  },
];

// Fale Conosco (fale-conosco.html)
export default function FaleConoscoScreen() {
  const { width } = useWindowDimensions();
  const columns = width >= 860 ? 2 : 1; // no desktop o site mostra os cards em grade

  return (
    <Screen>
      <Text style={styles.kicker}>ESTAMOS AQUI PARA AJUDAR</Text>
      <Text style={styles.title} accessibilityRole="header">
        Fale com a gente.
      </Text>
      <Text style={styles.intro}>
        Tem alguma dúvida, sugestão ou precisa de orientação? Escolha um dos nossos canais. Nossa equipe está pronta
        para atender você.
      </Text>

      <View style={styles.grid}>
        {OPTIONS.map((option) => (
          <View key={option.title} style={{ width: columns === 2 ? '48.8%' : '100%' }}>
            <ContactCard option={option} />
          </View>
        ))}
      </View>

      <CompanyCard />
    </Screen>
  );
}

function ContactCard({ option }) {
  return (
    <View style={styles.card}>
      <View style={[styles.illustration, { backgroundColor: option.iconBg }]}>
        <Text style={[styles.illustrationText, { color: option.iconColor }]}>{option.icon}</Text>
      </View>
      <Text style={styles.eyebrow}>{option.eyebrow.toUpperCase()}</Text>
      <Text style={styles.cardTitle}>{option.title}</Text>
      <Text style={styles.cardText}>{option.text}</Text>

      {option.button ? (
        <Pressable
          onPress={option.onPress}
          accessibilityRole="link"
          style={({ pressed }) => [styles.cardButtonWrap, pressed && { opacity: 0.85 }]}
        >
          <LinearGradient
            colors={[colors.green, colors.lime]}
            start={{ x: 0, y: 0.3 }}
            end={{ x: 1, y: 0.7 }}
            style={styles.cardButton}
          >
            <Text style={styles.cardButtonText}>{option.button}   ↗</Text>
          </LinearGradient>
        </Pressable>
      ) : (
        <View style={styles.noteRow}>
          <View style={styles.hoursDot} />
          <Text style={styles.noteText}>{option.note}</Text>
        </View>
      )}
    </View>
  );
}

function CompanyCard() {
  return (
    <LinearGradient
      colors={[colors.navy, colors.green]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={styles.company}
    >
      <View pointerEvents="none" style={styles.companyRing} />
      <View style={styles.companyMark}>
        <Text style={styles.companyMarkText}>EP</Text>
      </View>
      <Text style={[styles.eyebrow, { color: colors.eyebrowLight, marginTop: 26 }]}>NOSSA EMPRESA</Text>
      <Text style={styles.companyTitle}>Expresso Planalto</Text>
      <Text style={styles.companyText}>Conectando pessoas e destinos em Pouso Alegre e região.</Text>

      <View style={styles.companyDetails}>
        <Text style={styles.companyLabel}>RAZÃO SOCIAL</Text>
        <Text style={styles.companyValue}>Expresso Planalto Transporte e Logística Ltda.</Text>
        <Text style={[styles.companyLabel, { marginTop: 14 }]}>CNPJ</Text>
        <Text style={styles.companyValue}>08.352.952/0009-33</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  kicker: { fontFamily: fonts.bodyExtra, fontSize: 11.5, letterSpacing: 2.2, color: colors.eyebrowLight },
  title: { fontFamily: fonts.display, fontSize: 36, lineHeight: 44, color: colors.white, letterSpacing: -0.8, marginTop: 4 },
  intro: { fontFamily: fonts.body, fontSize: 15.5, lineHeight: 28, color: '#E3F3F2', marginTop: 10, marginBottom: 28 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 26 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 26,
    flexGrow: 1,
    ...shadow,
  },
  illustration: { width: 76, height: 76, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  illustrationText: { fontSize: 38, lineHeight: 46 },
  eyebrow: { fontFamily: fonts.bodyExtra, fontSize: 11.2, letterSpacing: 1.6, color: colors.green },
  cardTitle: { fontFamily: fonts.display, fontSize: 21, color: colors.navy, marginTop: 6 },
  cardText: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 24, color: colors.muted, marginTop: 8 },
  cardButtonWrap: { alignSelf: 'flex-start', marginTop: 20 },
  cardButton: { borderRadius: 9, paddingVertical: 12, paddingHorizontal: 18 },
  cardButtonText: { fontFamily: fonts.bodyBold, fontSize: 14.4, color: colors.white },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  hoursDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.lime,
    borderWidth: 3,
    borderColor: '#DDF6F3',
  },
  noteText: { flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.muted },

  company: {
    marginTop: 26,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(53,197,190,0.35)',
    padding: 26,
    overflow: 'hidden',
  },
  companyRing: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 34,
    borderColor: 'rgba(255,255,255,0.04)',
    top: -110,
    right: -110,
  },
  companyMark: {
    alignSelf: 'center',
    width: 62,
    height: 62,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
    backgroundColor: 'rgba(255,255,255,0.09)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyMarkText: { fontFamily: fonts.displayExtra, fontSize: 21.6, color: '#75DED8' },
  companyTitle: { fontFamily: fonts.display, fontSize: 28, color: colors.white, marginTop: 6 },
  companyText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 26, color: '#E3F3F2', marginTop: 8 },
  companyDetails: {
    marginTop: 22,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  companyLabel: { fontFamily: fonts.bodyExtra, fontSize: 11.2, letterSpacing: 1.6, color: colors.companyLabel },
  companyValue: { fontFamily: fonts.bodyBold, fontSize: 14.5, lineHeight: 22, color: colors.white, marginTop: 6 },
});
