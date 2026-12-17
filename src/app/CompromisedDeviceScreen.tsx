import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Warning from '@/shared/assets/illustrations/warning.svg';
import { colors, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

export function CompromisedDeviceScreen() {
  return (
    <SafeAreaView style={styles.container} testID="compromised-device">
      <View style={styles.content} accessibilityRole="alert">
        <Warning />
        <AppText variant="heading5" style={styles.center}>
          Cihazınız Güvenli Değil
        </AppText>
        <AppText variant="bodyMRegular" color="textMuted" style={styles.center}>
          Cihazınızda root ya da jailbreak izleri bulundu. Hesabınızı korumak için Kliq Ailem bu
          cihazda kullanılamaz.
        </AppText>
        <AppText variant="bodySRegular" color="textMuted" style={styles.center}>
          Cihazı fabrika ayarlarına döndürdükten sonra uygulamayı yeniden açabilirsiniz.
        </AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.l,
    paddingHorizontal: spacing.xl,
  },
  center: { textAlign: 'center' },
});
