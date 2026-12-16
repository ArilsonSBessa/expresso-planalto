import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../components/Screen';
import BusRoute from '../components/BusRoute';
import { colors, fonts } from '../theme';

const HIGHLIGHTS = [
  { title: 'Mobilidade', text: 'para o seu dia' },
  { title: 'Conexões', text: 'que aproximam' },
  { title: 'Pouso Alegre', text: 'e região' },
];

// Home (index.html)
export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const titleSize = width < 380 ? 42 : width >= 860 ? 64 : 48;

  return (
    <Screen
      contentStyle={styles.content}
      decoration={
        <>
          <View pointerEvents="none" style={[styles.orbit, styles.orbitOne]} />
          <View pointerEvents="none" style={[styles.orbit, styles.orbitTwo]} />
        </>
      }
    >
      <View style={styles.kicker}>
        <View style={styles.kickerLine} />
        <Text style={styles.kickerText}>EXPRESSO PLANALTO · POUSO ALEGRE</Text>
      </View>

      <Text
        style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.04 }]}
        accessibilityRole="header"
      >
        Seu caminho.{'\n'}
        <Text style={styles.titleAccent}>Nosso compromisso.</Text>
      </Text>

      <Text style={styles.description}>
        Mobilidade que aproxima pessoas, conecta destinos e faz parte da rotina de Pouso Alegre.
      </Text>

      <View style={styles.actions}>
        <Pressable
          onPress={() => router.navigate('/recarga-online')}
          accessibilityRole="link"
          style={({ pressed }) => [styles.action, styles.actionPrimary, pressed && { opacity: 0.85 }]}
        >
          <Text style={[styles.actionText, { color: '#063F40' }]}>Acessar recarga  ↗</Text>
        </Pressable>
        <Pressable
          onPress={() => router.navigate('/fale-conosco')}
          accessibilityRole="link"
          style={({ pressed }) => [styles.action, styles.actionSecondary, pressed && { opacity: 0.85 }]}
        >
          <Text style={[styles.actionText, { color: colors.white }]}>Fale conosco</Text>
        </Pressable>
      </View>

      <View style={styles.highlights}>
        {HIGHLIGHTS.map((item, index) => (
          <View key={item.title} style={styles.highlightWrap}>
            {index > 0 && <View style={styles.highlightDivider} />}
            <View>
              <Text style={styles.highlightTitle}>{item.title}</Text>
              <Text style={styles.highlightText}>{item.text}</Text>
            </View>
          </View>
        ))}
      </View>

      <BusRoute />

      <View style={styles.bottomLine}>
        <Text style={styles.bottomText}>CONFORTO · CONFIANÇA · MOBILIDADE</Text>
        <Text style={[styles.bottomText, { textAlign: 'right' }]}>
          DESDE AQUI, VOCÊ VAI MAIS LONGE <Text style={{ color: colors.lime }}>↗</Text>
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 27, paddingTop: 50, paddingBottom: 28 },
  orbit: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  orbitOne: { width: 560, height: 560, top: 140, left: -100 },
  orbitTwo: { width: 360, height: 360, top: 240, left: 0 },

  kicker: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22 },
  kickerLine: { width: 32, height: 2, backgroundColor: colors.lime },
  kickerText: { fontFamily: fonts.bodyBold, fontSize: 10.5, letterSpacing: 1.9, color: colors.kicker },

  title: { fontFamily: fonts.display, color: colors.white, letterSpacing: -1.5 },
  titleAccent: { color: colors.lime },
  description: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 27,
    color: '#D7EEEC',
    marginTop: 20,
    maxWidth: 560,
  },

  actions: { flexDirection: 'row', gap: 12, marginTop: 30, maxWidth: 560 },
  action: { flex: 1, minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  actionPrimary: { backgroundColor: colors.lime },
  actionSecondary: { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  actionText: { fontFamily: fonts.bodyBold, fontSize: 14 },

  highlights: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 34, rowGap: 10 },
  highlightWrap: { flexDirection: 'row' },
  highlightDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.22)', marginHorizontal: 9 },
  highlightTitle: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.white },
  highlightText: { fontFamily: fonts.body, fontSize: 10.5, color: '#A6CBC9' },

  bottomLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 24, marginTop: 30 },
  bottomText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 8.5, lineHeight: 15, letterSpacing: 0.8, color: '#A6CBC9' },
});
