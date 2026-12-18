import { Component, type ReactNode } from 'react';
import { View } from 'react-native';

import { createStyles, spacing } from '@/shared/theme';
import { AppText, Button } from '@/shared/ui';
import { t } from '@/shared/i18n';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset: () => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  private readonly restart = () => {
    this.props.onReset();
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return <ErrorFallback onRestart={this.restart} />;
  }
}

function ErrorFallback({ onRestart }: { onRestart: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <AppText variant="bodyXLBold" accessibilityRole="header" style={styles.text}>
        {t('Beklenmeyen bir sorun oluştu')}
      </AppText>
      <AppText variant="bodyMMedium" style={styles.text}>
        {t('Tamamlanan işlemleriniz güvende. Ana ekrandan devam edebilirsiniz.')}
      </AppText>
      <Button testID="restart" title={t('Ana Ekrana Dön')} onPress={onRestart} />
    </View>
  );
}

const useStyles = createStyles((colors) => ({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  text: { textAlign: 'center' },
}));
