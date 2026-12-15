import { Component, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { AppText, Button } from '@/shared/ui';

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

    return (
      <View style={styles.container}>
        <AppText variant="bodyXLBold" accessibilityRole="header" style={styles.text}>
          Beklenmeyen bir sorun oluştu
        </AppText>
        <AppText variant="bodyMMedium" style={styles.text}>
          Tamamlanan işlemleriniz güvende. Ana ekrandan devam edebilirsiniz.
        </AppText>
        <Button testID="restart" title="Ana Ekrana Dön" onPress={this.restart} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  text: { textAlign: 'center' },
});
