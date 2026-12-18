import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CameraView, scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import { launchImageLibraryAsync } from 'expo-image-picker';
import ImageIcon from 'lucide-react-native/icons/image';
import { useRef } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import type { RootStackParamList } from '@/shared/navigation/types';
import { createStyles, radius, spacing, useColors } from '@/shared/theme';
import { AppText, Button, haptics, Screen, showToast } from '@/shared/ui';

import { readTransferQr, type ScannedTransfer } from '../model/readTransferQr';
import { t } from '@/shared/i18n';

const RESCAN_DELAY_MS = 2_000;

type Props = NativeStackScreenProps<RootStackParamList, 'ScanQr'>;

export function ScanQrScreen({ navigation, route }: Props) {
  const styles = useStyles();
  const colors = useColors();
  const [permission, requestPermission] = useCameraPermissions();
  const isHandling = useRef(false);

  const finish = (scanned: ScannedTransfer) => {
    haptics.success();
    if (route.params.mode === 'pick') navigation.popTo('Transfer', { scanned });
    else navigation.replace('Transfer', { scanned });
  };

  const handleText = (text: string) => {
    if (isHandling.current) return;
    isHandling.current = true;
    const scanned = readTransferQr(text);
    if (scanned) {
      finish(scanned);
      return;
    }
    showToast({
      type: 'ERROR',
      title: t('QR kodda IBAN bulunamadı'),
      message: t('TR ile başlayan bir IBAN içeren QR kodu okutun.'),
    });
    setTimeout(() => {
      isHandling.current = false;
    }, RESCAN_DELAY_MS);
  };

  const pickFromGallery = async () => {
    try {
      const picked = await launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
      const uri = picked.canceled ? undefined : picked.assets[0]?.uri;
      if (!uri) return;
      const [code] = await scanFromURLAsync(uri, ['qr']);
      if (code) handleText(code.data);
      else showToast({ type: 'ERROR', title: t('Görselde QR kod bulunamadı') });
    } catch {
      showToast({ type: 'ERROR', title: t('Görsel okunamadı') });
    }
  };

  const galleryButton = (
    <Button
      testID="scan-gallery"
      title={t('Galeriden Seç')}
      variant="outline"
      onPress={() => void pickFromGallery()}
    />
  );

  return (
    <Screen title={t('QR ile IBAN Okut')} footer={galleryButton}>
      <View style={styles.content}>
        <View style={styles.frame}>
          {permission?.granted ? (
            <CameraView
              testID="scan-camera"
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => handleText(data)}
            />
          ) : (
            <View style={styles.permission}>
              <AppText variant="bodyMBold" color="onBrand" style={styles.center}>
                {t('Kamera izni gerekli')}
              </AppText>
              <AppText variant="bodySRegular" color="onBrand" style={styles.center}>
                {t(
                  'QR kodu okutmak için kameraya erişim izni verin. Kamera yalnızca bu ekranda açılır, görüntü kaydedilmez.',
                )}
              </AppText>
              {permission && (
                <Button
                  testID="scan-allow"
                  size="medium"
                  title={permission.canAskAgain ? t('İzin Ver') : t('Ayarları Aç')}
                  onPress={() =>
                    permission.canAskAgain ? void requestPermission() : void Linking.openSettings()
                  }
                />
              )}
            </View>
          )}
        </View>
        <View style={styles.hint}>
          <ImageIcon size={18} strokeWidth={1.5} color={colors.textMuted} />
          <AppText variant="bodySRegular" color="textMuted" style={styles.hintText}>
            {t('IBAN içeren QR kodu çerçeveye getirin ya da ekran görüntüsünü galeriden seçin.')}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const useStyles = createStyles((colors) => ({
  content: { gap: spacing.l },
  frame: {
    aspectRatio: 1,
    overflow: 'hidden',
    borderRadius: radius.m,
    backgroundColor: colors.brand,
  },
  permission: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.m,
    padding: spacing.xl,
  },
  center: { textAlign: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  hintText: { flex: 1 },
}));
