import * as Clipboard from 'expo-clipboard';
import ClipboardPaste from 'lucide-react-native/icons/clipboard-paste';
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { findTurkishIban } from '@/shared/lib';
import { colors, radius, spacing } from '@/shared/theme';
import { AppText, showToast } from '@/shared/ui';

interface ClipboardIbanSuggestionProps {
  ownIban: string;
  onPaste: (iban: string) => void;
}

export function ClipboardIbanSuggestion({ ownIban, onPaste }: ClipboardIbanSuggestionProps) {
  const [hasText, setHasText] = useState(false);
  const isLargeText = useWindowDimensions().fontScale > 1.15;

  useEffect(() => {
    const check = () =>
      void Clipboard.hasStringAsync()
        .then(setHasText)
        .catch(() => setHasText(false));
    check();
    const appState = AppState.addEventListener('change', (status) => {
      if (status === 'active') check();
    });
    const clipboard = Clipboard.addClipboardListener(check);
    return () => {
      appState.remove();
      clipboard.remove();
    };
  }, []);

  if (!hasText) return null;

  const applyText = (text: string) => {
    const iban = findTurkishIban(text);
    if (!iban) {
      showToast({
        type: 'INFO',
        title: 'Panoda IBAN bulunamadı',
        message: 'Kopyaladığınız metinde TR ile başlayan bir IBAN yok.',
      });
      return;
    }
    if (iban === ownIban) {
      showToast({
        type: 'INFO',
        title: 'Bu IBAN sizin hesabınız',
        message: 'Kendi hesabınıza FAST ile gönderim yapamazsınız.',
      });
      return;
    }
    onPaste(iban);
  };

  const pasteFromClipboard = async () => {
    try {
      applyText(await Clipboard.getStringAsync());
    } catch {
      showToast({ type: 'ERROR', title: 'Pano okunamadı' });
    }
  };

  return (
    <View testID="clipboard-iban" style={styles.container}>
      <ClipboardPaste size={20} strokeWidth={1.5} color={colors.text} />
      <View style={styles.texts}>
        <AppText variant="bodySBold">Kopyaladığınız IBAN’ı yapıştırın</AppText>
        <AppText variant="bodyXSMedium" color="textMuted">
          Mesajın tamamını kopyalasanız da IBAN ayıklanır.
        </AppText>
      </View>
      {Clipboard.isPasteButtonAvailable && !isLargeText ? (
        <Clipboard.ClipboardPasteButton
          testID="clipboard-paste"
          acceptedContentTypes={['plain-text']}
          displayMode="labelOnly"
          cornerStyle="capsule"
          backgroundColor={colors.text}
          foregroundColor={colors.surface}
          style={styles.pasteButton}
          onPress={(data) => {
            if (data.type === 'text') applyText(data.text);
          }}
        />
      ) : (
        <Pressable
          testID="clipboard-paste"
          accessibilityRole="button"
          accessibilityLabel="Panodan yapıştır"
          onPress={() => void pasteFromClipboard()}
          style={styles.fallbackButton}
        >
          <AppText variant="bodySBold" color="surface">
            Yapıştır
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    padding: spacing.m,
    borderRadius: radius.m,
    backgroundColor: colors.primarySoft,
  },
  texts: { flex: 1, gap: 2 },
  pasteButton: { width: 92, height: 34 },
  fallbackButton: {
    minWidth: 92,
    minHeight: 34,
    paddingHorizontal: spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.text,
  },
});
