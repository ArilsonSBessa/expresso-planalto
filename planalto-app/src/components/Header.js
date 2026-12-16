import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LogoMark from './LogoMark';
import { colors, fonts, MAX_WIDTH } from '../theme';

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Recarga Online', href: '/recarga-online' },
  { label: 'Fale Conosco', href: '/fale-conosco' },
];

// No site, a página de cadastro deixa "Recarga Online" marcado no menu (pagamento e relatório também).
function isActive(pathname, href) {
  if (href === '/recarga-online') return [href, '/cadastro', '/pagamento', '/relatorio', '/relatorio-diario'].includes(pathname);
  return pathname === href;
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 860; // Telas largas (tablet/web): menu em linha, como no desktop do site

  function goTo(href) {
    setMenuOpen(false);
    if (href !== pathname) router.navigate(href);
  }

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.container}>
        <Pressable
          style={styles.logo}
          onPress={() => goTo('/')}
          accessibilityRole="link"
          accessibilityLabel="Expresso Planalto, ir para Home"
        >
          <LogoMark />
          <View>
            <Text style={styles.brand}>Expresso Planalto</Text>
            <Text style={styles.city}>POUSO ALEGRE</Text>
          </View>
        </Pressable>

        {isWide ? (
          <View style={styles.inlineNav}>
            {NAV_LINKS.map((link) => (
              <NavItem key={link.href} link={link} active={isActive(pathname, link.href)} onPress={goTo} inline />
            ))}
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.menuToggle, pressed && { opacity: 0.8 }]}
            onPress={() => setMenuOpen((open) => !open)}
            accessibilityRole="button"
            accessibilityLabel={menuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            accessibilityState={{ expanded: menuOpen }}
          >
            <View style={[styles.bar, menuOpen && styles.barTopOpen]} />
            <View style={[styles.bar, menuOpen && { opacity: 0 }]} />
            <View style={[styles.bar, menuOpen && styles.barBottomOpen]} />
          </Pressable>
        )}
      </View>

      {!isWide && menuOpen && (
        <View style={styles.dropdown}>
          {NAV_LINKS.map((link) => (
            <NavItem key={link.href} link={link} active={isActive(pathname, link.href)} onPress={goTo} />
          ))}
        </View>
      )}
    </View>
  );
}

function NavItem({ link, active, onPress, inline }) {
  return (
    <Pressable
      onPress={() => onPress(link.href)}
      accessibilityRole="link"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        inline ? styles.inlineItem : styles.dropdownItem,
        active && styles.itemActive,
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text style={styles.itemText}>{link.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.header,
    paddingHorizontal: '5%',
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 15,
    elevation: 10,
  },
  container: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  brand: { fontFamily: fonts.brand, fontSize: 17, color: colors.white, letterSpacing: 0.3 },
  city: { fontFamily: fonts.bodyMedium, fontSize: 11, color: '#C4E4E2', letterSpacing: 2.4, marginTop: 2 },

  menuToggle: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  bar: { width: 22, height: 2, borderRadius: 2, backgroundColor: colors.white },
  barTopOpen: { transform: [{ translateY: 7 }, { rotate: '45deg' }] },
  barBottomOpen: { transform: [{ translateY: -7 }, { rotate: '-45deg' }] },

  dropdown: {
    // Abre por cima do conteúdo, como o menu mobile do site
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    paddingHorizontal: '5%',
    paddingTop: 8,
    paddingBottom: 16,
    gap: 4,
    backgroundColor: colors.footer,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 12,
  },
  dropdownItem: { paddingVertical: 14, paddingHorizontal: 14, borderRadius: 10 },
  inlineNav: { flexDirection: 'row', gap: 8 },
  inlineItem: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  itemActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderBottomWidth: 2,
    borderBottomColor: colors.lime,
  },
  itemText: { fontFamily: fonts.bodyBold, fontSize: 15, color: '#E1F7F5' },
});
