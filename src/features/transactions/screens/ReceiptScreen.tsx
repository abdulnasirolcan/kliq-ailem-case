import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { RootStackParamList } from '@/shared/navigation/types';
import { radius, spacing } from '@/shared/theme';
import { AppText, Button, Card, ErrorState, Screen, showToast, Skeleton } from '@/shared/ui';

import { useReceipt } from '../api/transactionsApi';
import { getReceiptRows } from '../model/receiptRows';
import { shareReceipt } from '../model/shareReceipt';
import type { Receipt } from '../model/types';
import { DetailRows } from '../ui/DetailRows';
import { HomeButton } from '../ui/HomeButton';
import { t } from '@/shared/i18n';

export function ReceiptScreen({ route }: NativeStackScreenProps<RootStackParamList, 'Receipt'>) {
  const { childId, transactionId } = route.params;
  const { data: receipt, error, isFetching, refetch } = useReceipt(transactionId, childId);
  const [isSharing, setIsSharing] = useState(false);

  const share = async (current: Receipt) => {
    setIsSharing(true);
    try {
      await shareReceipt(current);
    } catch {
      showToast({
        type: 'ERROR',
        title: t('Dekont paylaşılamadı'),
        message: t('Lütfen tekrar deneyin.'),
      });
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Screen
      title={t('Dekont')}
      headerAction={<HomeButton />}
      footer={
        receipt && (
          <Button
            testID="share-receipt"
            title={t('PDF Olarak Paylaş')}
            loading={isSharing}
            onPress={() => void share(receipt)}
          />
        )
      }
    >
      {receipt ? (
        <Card style={styles.card}>
          <View style={styles.heading}>
            <AppText variant="bodyLBold">{t('İşlem Dekontu')}</AppText>
            <AppText variant="bodyMMedium" color="textMuted">
              {receipt.category}
            </AppText>
          </View>
          <DetailRows
            rows={getReceiptRows(receipt)}
            totalLabel={t('Toplam')}
            total={receipt.formattedTotal}
          />
        </Card>
      ) : error ? (
        <ErrorState error={error} retrying={isFetching} onRetry={refetch} />
      ) : (
        <Skeleton height={420} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xl,
    marginTop: -spacing.s,
    padding: spacing.xl,
    borderRadius: radius.s * 2,
  },
  heading: { gap: spacing.xs },
});
