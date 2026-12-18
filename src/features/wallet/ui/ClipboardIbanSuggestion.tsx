import * as Clipboard from 'expo-clipboard';
import ClipboardPaste from 'lucide-react-native/icons/clipboard-paste';
import { useEffect, useState } from 'react';
import { AppState, Pressable, useWindowDimensions, View } from 'react-native';

import { findTurkishIban } from '@/shared/lib';
import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText, showToast } from '@/shared/ui';
import { t } from '@/shared/i18n';

interface ClipboardIbanSuggestionProps {
  ownIban: string;
  onPaste: (iban: string) => void;
}

export function ClipboardIbanSuggestion({ ownIban, onPaste }: ClipboardIbanSuggestionProps) {
  const styles = useStyles();
  const colors = useColors();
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
        title: t('Panoda IBAN bulunamadı'),
        message: t('Kopyaladığınız metinde TR ile başlayan bir IBAN yok.'),
      });
      return;
    }
    if (iban === ownIban) {
      showToast({
        type: 'INFO',
        title: t('Bu IBAN sizin hesabınız'),
        message: t('Kendi hesabınıza FAST ile gönderim yapamazsınız.'),
      });
      return;
    }
    onPaste(iban);
  };

  const pasteFromClipboard = async () => {
    try {
      applyText(await Clipboard.getStringAsync());
    } catch {
      showToast({ type: 'ERROR', title: t('Pano okunamadı') });
    }
  };

  return (
    <View testID="clipboard-iban" style={styles.container}>
      <ClipboardPaste size={20} strokeWidth={1.5} color={colors.text} />
      <View style={styles.texts}>
        <AppText variant="bodySBold">{t('Kopyaladığınız IBAN’ı yapıştırın')}</AppText>
        <AppText variant="bodyXSMedium" color="textMuted">
          {t('Mesajın tamamını kopyalasanız da IBAN ayıklanır.')}
        </AppText>
      </View>
      {Clipboard.isPasteButtonAvailable && !isLargeText ? (
        <Clipboard.ClipboardPasteButton
          testID="clipboard-paste"
          acceptedContentTypes={['plain-text']}
          displayMode="labelOnly"
          cornerStyle="capsule"
          backgroundColor={colors.brand}
          foregroundColor={colors.onBrand}
          style={styles.pasteButton}
          onPress={(data) => {
            if (data.type === 'text') applyText(data.text);
          }}
        />
      ) : (
        <Pressable
          testID="clipboard-paste"
          accessibilityRole="button"
          accessibilityLabel={t('Panodan yapıştır')}
          onPress={() => void pasteFromClipboard()}
          style={styles.fallbackButton}
        >
          <AppText variant="bodySBold" color="onBrand">
            {t('Yapıştır')}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const useStyles = createStyles((colors) => ({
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
    backgroundColor: colors.brand,
  },
}));
