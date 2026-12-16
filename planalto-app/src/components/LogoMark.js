import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

// Mesmo SVG do .logo-box do site (moldura quadrada aberta à direita).
export default function LogoMark({ size = 49 }) {
  const icon = Math.round(size * 0.61);
  return (
    <LinearGradient
      colors={['rgba(53,197,190,0.2)', 'rgba(53,197,190,0.12)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.box, { width: size, height: size, borderRadius: size * 0.29 }]}
    >
      <View>
        <Svg width={icon} height={icon} viewBox="0 0 200 200">
          <Path d="M196,52V4H4v192h192v-48h4v52H0V0h200v52H196z" fill={colors.lime} />
        </Svg>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
