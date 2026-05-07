import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import {
  AppAlertButton,
  AppAlertState,
  hideAppAlert,
  subscribeAppAlert,
} from '../services/appAlert';
import { SPACING, useTheme } from '../theme';

function getAlertIcon(
  title?: string,
  accentColor?: string,
): {
  name: keyof typeof MaterialIcons.glyphMap;
  color: string;
} {
  const lowerTitle = (title || '').toLowerCase();
  if (
    lowerTitle.includes('erro') ||
    lowerTitle.includes('error') ||
    lowerTitle.includes('falha') ||
    lowerTitle.includes('fail')
  ) {
    return { name: 'error-outline', color: '#FF453A' };
  }
  if (
    lowerTitle.includes('sucesso') ||
    lowerTitle.includes('success') ||
    lowerTitle.includes('salvo') ||
    lowerTitle.includes('saved')
  ) {
    return { name: 'check-circle-outline', color: '#30D158' };
  }
  if (
    lowerTitle.includes('aviso') ||
    lowerTitle.includes('warning') ||
    lowerTitle.includes('atenção')
  ) {
    return { name: 'warning-amber', color: '#FF9F0A' };
  }
  if (
    lowerTitle.includes('delet') ||
    lowerTitle.includes('remov') ||
    lowerTitle.includes('exclu')
  ) {
    return { name: 'delete-outline', color: '#FF453A' };
  }
  if (
    lowerTitle.includes('pro') ||
    lowerTitle.includes('premium') ||
    lowerTitle.includes('upgrade')
  ) {
    return { name: 'workspace-premium', color: '#FFD700' };
  }
  if (lowerTitle.includes('permiss')) {
    return { name: 'lock-outline', color: '#FF9F0A' };
  }
  // Use accent color from theme instead of hardcoded blue
  return { name: 'info-outline', color: accentColor || '#5AC8FA' };
}

export function AppAlertHost() {
  const theme = useTheme();
  const { t } = useI18n();
  const isDark = theme.mode === 'dark';

  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const [state, setState] = useState<AppAlertState>({
    visible: false,
    title: undefined,
    message: undefined,
    buttons: [],
    dismissible: true,
  });

  useEffect(() => subscribeAppAlert(setState), []);

  useEffect(() => {
    if (state.visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.visible]);

  const buttons = useMemo(() => {
    if (!state.buttons || state.buttons.length === 0) return [{ text: t('common.ok') }];
    return state.buttons;
  }, [state.buttons, t]);

  const onDismiss = () => {
    if (!state.dismissible) return;
    hideAppAlert();
  };

  const handlePress = async (btn: AppAlertButton) => {
    hideAppAlert();
    try {
      await btn.onPress?.();
    } catch (e) {
      console.error('[AppAlert] button onPress error', e);
    }
  };

  const alertIcon = getAlertIcon(state.title, theme.accent.color);
  const isStacked = buttons.length >= 3;
  const isTwoButtons = buttons.length === 2;
  const isSingleButton = buttons.length === 1;

  return (
    <Modal
      visible={state.visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={onDismiss}>
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <Pressable
            style={[
              styles.card,
              {
                backgroundColor: isDark ? 'rgba(30,30,32,0.98)' : 'rgba(255,255,255,0.98)',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
              },
            ]}
            onPress={() => {}}
          >
            {/* Icon Header */}
            <View style={[styles.iconContainer, { backgroundColor: alertIcon.color + '15' }]}>
              <MaterialIcons name={alertIcon.name} size={32} color={alertIcon.color} />
            </View>

            {/* Title */}
            {!!state.title && (
              <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#1D1D1F' }]}>
                {state.title}
              </Text>
            )}

            {/* Message */}
            {!!state.message && (
              <Text
                style={[
                  styles.message,
                  { color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)' },
                ]}
              >
                {state.message}
              </Text>
            )}

            {/* Buttons */}
            <View
              style={[
                styles.buttonsContainer,
                isStacked ? styles.buttonsContainerStacked : null,
                isTwoButtons ? styles.buttonsContainerTwo : null,
                isSingleButton ? styles.buttonsContainerSingle : null,
              ]}
            >
              {buttons.map((btn, idx) => {
                const isCancel = btn.style === 'cancel';
                const isDestructive = btn.style === 'destructive';

                let buttonBg = theme.accent.color;
                let buttonTextColor = isDark ? '#000' : '#000';

                if (isCancel) {
                  buttonBg = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
                  buttonTextColor = isDark ? '#FFFFFF' : '#1D1D1F';
                } else if (isDestructive) {
                  buttonBg = '#FF453A';
                  buttonTextColor = '#FFFFFF';
                }

                return (
                  <Pressable
                    key={`${btn.text}-${idx}`}
                    onPress={() => handlePress(btn)}
                    style={({ pressed }) => [
                      styles.button,
                      isStacked ? styles.buttonStacked : null,
                      isSingleButton ? styles.buttonSingle : null,
                      {
                        backgroundColor: buttonBg,
                        opacity: pressed ? 0.8 : 1,
                        flex: isTwoButtons ? 1 : undefined,
                        marginLeft: idx > 0 && isTwoButtons ? SPACING.sm : 0,
                        marginTop: idx > 0 && isStacked ? SPACING.sm : 0,
                      },
                    ]}
                  >
                    <Text style={[styles.buttonText, { color: buttonTextColor }]}>{btn.text}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 340,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    paddingTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 25,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  buttonsContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: SPACING.sm,
  },
  buttonsContainerTwo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonsContainerSingle: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonsContainerStacked: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: SPACING.lg,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonStacked: {
    width: '100%',
  },
  buttonSingle: {
    minWidth: 180,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
});
