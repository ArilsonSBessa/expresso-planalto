// Cores, fontes e medidas tiradas do style.css do site (variáveis :root e estilos finais).

export const colors = {
  navy: '#03484A',
  green: '#087F7C',
  greenDark: '#056B68',
  lime: '#35C5BE',
  teal: '#35C5BE',
  ink: '#173B3D',
  muted: '#607A7B',
  paper: '#EAF4F3',
  line: '#CFE4E2',
  white: '#FFFFFF',

  header: 'rgba(2, 63, 66, 0.98)',
  footer: '#023F42',
  footerText: '#C6D6DC',

  inputBg: '#FBFCFD',
  inputBorder: '#D8E1E5',
  label: '#35595A',
  cardBorder: '#C7E2DF',

  kicker: '#C6F0EC',
  eyebrowLight: '#8DE5DF',
  companyLabel: '#BFE36B',

  successBg: '#DDF6F3',
  successText: '#056B68',
  successBorder: '#B9E8E3',
  errorBg: '#FFF0EF',
  errorText: '#9B302B',
  errorBorder: '#F1CECA',
};

// Gradiente de fundo das páginas: linear-gradient(120deg, #03484A 0%, #03484A 53%, #087F7C 100%)
export const pageGradient = {
  colors: ['#03484A', '#03484A', '#087F7C'],
  locations: [0, 0.53, 1],
  start: { x: 0, y: 0.2 },
  end: { x: 1, y: 0.8 },
};

export const fonts = {
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemi: 'DMSans_600SemiBold',
  bodyBold: 'DMSans_700Bold',
  bodyExtra: 'DMSans_800ExtraBold',
  display: 'Outfit_700Bold',
  displayExtra: 'Outfit_800ExtraBold',
  brand: 'Manrope_800ExtraBold',
};

export const shadow = {
  shadowColor: '#03484A',
  shadowOffset: { width: 0, height: 18 },
  shadowOpacity: 0.12,
  shadowRadius: 25,
  elevation: 8,
};

// Mesma largura máxima do site (.header-container { max-width: 1240px })
export const MAX_WIDTH = 1240;
