import { Linking } from 'react-native';
import { RaveXAlert } from '$components/RaveXAlert';

export const LEGAL_DOCUMENT_URLS = {
  terms: 'https://ravex.live/RavexTermsandConditions.pdf',
  privacy: 'https://ravex.live/RavexPrivacyPolicy.pdf',
  childSafety: 'https://ravex.live/child-safety',
  contact: 'https://ravex.live/contact',
} as const;

export async function openLegalDocument(
  document: keyof typeof LEGAL_DOCUMENT_URLS,
) {
  const url = LEGAL_DOCUMENT_URLS[document];

  try {
    await Linking.openURL(url);
  } catch {
    RaveXAlert.alert(
      'Unable to open this page',
      'Please try again later or visit ravex.live.',
    );
  }
}
