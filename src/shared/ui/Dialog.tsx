import type { FC, ReactNode } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import { createStyles, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Button } from './Button';

interface DialogAction {
  label: string;
  onPress: () => void;
}

interface DialogProps {
  title: string;
  message: string;
  primary: DialogAction;
  secondary?: DialogAction;
  illustration?: FC<SvgProps>;
  caption?: string;
  children?: ReactNode;
  loading?: boolean;
  onDismiss?: () => void;
}

export function Dialog({
  title,
  message,
  primary,
  secondary,
  illustration: Illustration,
  caption,
  children,
  loading = false,
  onDismiss = (secondary ?? primary).onPress,
}: DialogProps) {
  const styles = useStyles();
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={() => {
        if (!loading) onDismiss();
      }}
    >
      <View style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.dialog}>
          <ScrollView
            bounces={false}
            contentContainerStyle={[styles.content, Illustration && styles.withIllustration]}
          >
            {Illustration && <Illustration />}
            <View style={styles.texts}>
              <AppText variant="bodyXLBold" accessibilityRole="header" style={styles.center}>
                {title}
              </AppText>
              <AppText variant="bodyMMedium" style={styles.center}>
                {message}
              </AppText>
              {caption && (
                <AppText variant="bodyXSRegular" color="textMuted" style={styles.center}>
                  {caption}
                </AppText>
              )}
            </View>
            {children}
            <View style={styles.actions}>
              <Button
                testID="dialog-primary"
                title={primary.label}
                size="medium"
                loading={loading}
                onPress={primary.onPress}
              />
              {secondary && (
                <Button
                  testID="dialog-secondary"
                  title={secondary.label}
                  size="medium"
                  variant="outline"
                  disabled={loading}
                  onPress={secondary.onPress}
                />
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = createStyles((colors) => ({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 17,
    backgroundColor: colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    maxHeight: '90%',
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  content: { alignItems: 'center', gap: spacing.l, padding: 32 },
  withIllustration: { paddingTop: 40 },
  texts: { alignSelf: 'stretch', gap: 20 },
  center: { textAlign: 'center' },
  actions: { width: '100%', maxWidth: 232, gap: spacing.xl },
}));
