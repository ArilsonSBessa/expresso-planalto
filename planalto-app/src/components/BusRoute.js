import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '../theme';

const ROUTE = 'M55 410C150 410 122 300 230 300C338 300 290 165 405 165C495 165 480 80 590 80';

// Ilustração da Home (.home-visual): rota tracejada + ônibus + rótulos + nota.
// O SVG é o mesmo do index.html, convertido para react-native-svg.
export default function BusRoute() {
  return (
    <View style={styles.wrapper} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.label, styles.labelDestination]}>
        <View style={styles.dot} />
        <Text style={styles.labelText}>NOVOS DESTINOS</Text>
      </View>

      <Svg width="100%" height="100%" viewBox="0 0 640 520" fill="none">
        <Defs>
          <LinearGradient id="routeGradient" x1="55" y1="410" x2="590" y2="80" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#35C5BE" />
            <Stop offset="1" stopColor="#22B99A" />
          </LinearGradient>
        </Defs>
        <Path d={ROUTE} stroke="url(#routeGradient)" strokeDasharray="7 12" strokeLinecap="round" strokeWidth={3} />
        <Path d={ROUTE} stroke="#35C5BE" strokeLinecap="round" strokeOpacity={0.16} strokeWidth={28} />
        <Circle cx={55} cy={410} r={10} fill="#35C5BE" />
        <Circle cx={230} cy={300} r={7} fill="#fff" />
        <Circle cx={405} cy={165} r={7} fill="#fff" />
        <Circle cx={590} cy={80} r={10} fill="#35C5BE" />
        <G transform="translate(190 72) rotate(-8 160 120)">
          <Rect x={24} y={32} width={330} height={174} rx={30} fill="#041F32" fillOpacity={0.28} />
          <Rect x={12} y={18} width={330} height={174} rx={30} fill="#F5F8F6" />
          <Path d="M42 18H312C329 18 342 31 342 48V139H12V48C12 31 25 18 42 18Z" fill="#DCE9E5" />
          <Path d="M42 31H312C320 31 327 38 327 46V103H27V46C27 38 34 31 42 31Z" fill="#0B4058" />
          <Path d="M177 31V103M27 111H327" stroke="#35C5BE" strokeWidth={5} />
          <Path d="M12 139H342V161C342 178 328 192 311 192H43C26 192 12 178 12 161V139Z" fill="#087A52" />
          <Path d="M12 139H342V150H12Z" fill="#35C5BE" />
          <Rect x={42} y={155} width={34} height={8} rx={4} fill="#EAF4EE" />
          <Rect x={90} y={155} width={34} height={8} rx={4} fill="#EAF4EE" />
          <Rect x={138} y={155} width={34} height={8} rx={4} fill="#EAF4EE" />
          <Circle cx={78} cy={190} r={22} fill="#082B43" />
          <Circle cx={78} cy={190} r={10} fill="#B7C5C9" />
          <Circle cx={275} cy={190} r={22} fill="#082B43" />
          <Circle cx={275} cy={190} r={10} fill="#B7C5C9" />
          <SvgText x={170} y={128} fill="#082B43" fontSize={17} fontFamily={fonts.bodyBold} textAnchor="middle">
            EXPRESSO PLANALTO
          </SvgText>
        </G>
      </Svg>

      <View style={[styles.label, styles.labelOrigin]}>
        <View style={styles.dot} />
        <Text style={styles.labelText}>POUSO ALEGRE</Text>
      </View>

      <View style={styles.note}>
        <View style={styles.noteIcon}>
          <Text style={styles.noteIconText}>✦</Text>
        </View>
        <View>
          <Text style={styles.noteTitle}>Conectando você</Text>
          <Text style={styles.noteText}>ao que importa todos os dias</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: '100%', maxWidth: 560, aspectRatio: 640 / 520, alignSelf: 'center', marginTop: 34, marginBottom: 58 },
  label: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 2 },
  labelDestination: { top: -12, right: 0 },
  labelOrigin: { bottom: 14, left: 0 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.lime,
    borderWidth: 3,
    borderColor: 'rgba(53,197,190,0.3)',
  },
  labelText: { fontFamily: fonts.bodyBold, fontSize: 11.5, letterSpacing: 2.2, color: '#EAF8F6' },
  note: {
    position: 'absolute',
    right: 0,
    bottom: -58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 13,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(4,31,48,0.68)',
    zIndex: 2,
  },
  noteIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(53,197,190,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteIconText: { color: '#65DAD3', fontSize: 16 },
  noteTitle: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.white },
  noteText: { fontFamily: fonts.body, fontSize: 11.5, color: '#CFE6E4' },
});
