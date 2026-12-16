import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, MAX_WIDTH } from '../theme';
import { CONTACT, callPhone, openEmail, openWhatsApp } from '../utils/contact';

export default function Footer() {
  return (
    <View style={styles.footer}>
      <View style={styles.inner}>
        <View style={styles.brandRow}>
          <LinearGradient
            colors={['rgba(53,197,190,0.2)', 'rgba(53,197,190,0.12)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logo}
          >
            <Text style={styles.logoText}>EP</Text>
          </LinearGradient>
          <View style={styles.brandText}>
            <Text style={styles.brandName}>Expresso Planalto</Text>
            <Text style={styles.brandCity}>POUSO ALEGRE</Text>
            <Text style={styles.brandDescription}>Mobilidade que aproxima pessoas e conecta destinos.</Text>
          </View>
        </View>

        <View style={styles.contact}>
          <Text style={styles.contactTitle}>Atendimento</Text>
          <FooterLink label="WhatsApp ↗" onPress={openWhatsApp} />
          <FooterLink label="E-mail da ouvidoria" onPress={openEmail} />
          <FooterLink label={CONTACT.phoneLabel} onPress={callPhone} />
          <Text style={styles.hours}>{CONTACT.hours}</Text>
        </View>

        <View style={styles.bottom}>
          <Text style={styles.bottomText}>© 2026 Expresso Planalto. Todos os direitos reservados.</Text>
          <Text style={styles.bottomText}>Pouso Alegre · MG</Text>
        </View>
      </View>
    </View>
  );
}

function FooterLink({ label, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={6}>
      {({ pressed }) => <Text style={[styles.link, pressed && { color: colors.lime }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  footer: { backgroundColor: colors.footer, paddingHorizontal: 27, paddingTop: 36, paddingBottom: 24 },
  inner: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(53,197,190,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontFamily: fonts.displayExtra, fontSize: 17.6, color: '#55D3CC' },
  brandText: { flex: 1, alignItems: 'center' },
  brandName: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },
  brandCity: { fontFamily: fonts.bodyMedium, fontSize: 10.5, letterSpacing: 2.2, color: colors.footerText },
  brandDescription: {
    fontFamily: fonts.body,
    fontSize: 13.5,
    lineHeight: 22,
    color: colors.footerText,
    textAlign: 'center',
  },
  contact: { marginTop: 28, gap: 8 },
  contactTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.white, marginBottom: 6 },
  link: { fontFamily: fonts.body, fontSize: 14, color: colors.footerText, paddingVertical: 2 },
  hours: { fontFamily: fonts.body, fontSize: 11.5, color: '#9EB8BE', marginTop: 2 },
  bottom: {
    marginTop: 30,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    gap: 4,
  },
  bottomText: { fontFamily: fonts.body, fontSize: 11.5, color: '#9EB8BE', textAlign: 'center' },
});
