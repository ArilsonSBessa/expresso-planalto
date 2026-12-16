import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import Header from './Header';
import Footer from './Footer';
import { colors, pageGradient } from '../theme';

// Estrutura comum a todas as páginas do site: header + conteúdo com fundo em gradiente + footer.
export default function Screen({ children, contentStyle, maxWidth = 1240, decoration }) {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Header />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.page}>
            <LinearGradient {...pageGradient} style={StyleSheet.absoluteFill} />
            {/* Brilhos radiais do fundo (os dois radial-gradient do CSS) */}
            <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
              <Defs>
                <RadialGradient id="glowRight" cx="78%" cy="42%" rx="55%" ry="38%">
                  <Stop offset="0" stopColor="#138E6F" stopOpacity={0.3} />
                  <Stop offset="1" stopColor="#138E6F" stopOpacity={0} />
                </RadialGradient>
                <RadialGradient id="glowLeft" cx="8%" cy="90%" rx="55%" ry="38%">
                  <Stop offset="0" stopColor="#087F7C" stopOpacity={0.24} />
                  <Stop offset="1" stopColor="#087F7C" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#glowRight)" />
              <Rect width="100%" height="100%" fill="url(#glowLeft)" />
            </Svg>
            {decoration}
            <View style={[styles.content, { maxWidth }, contentStyle]}>{children}</View>
          </View>
          <Footer />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.footer },
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  page: { flexGrow: 1, overflow: 'hidden' },
  content: { width: '100%', alignSelf: 'center', paddingHorizontal: 18, paddingTop: 36, paddingBottom: 48 },
});
