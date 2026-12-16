import { Alert, Linking } from 'react-native';

export const CONTACT = {
  whatsappUrl: 'https://wa.me/5535999973408',
  email: 'ouvidoria1pousoalegre@gmail.com',
  phoneLabel: '0800 038 0140',
  phoneDial: '08000380140',
  hours: 'Segunda a sexta, das 08h às 17h45',
};

export async function openUrl(url) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Não foi possível abrir', 'Verifique se há um aplicativo instalado para essa ação.');
  }
}

export const openWhatsApp = () => openUrl(CONTACT.whatsappUrl);
export const openEmail = () => openUrl(`mailto:${CONTACT.email}`);
export const callPhone = () => openUrl(`tel:${CONTACT.phoneDial}`);
