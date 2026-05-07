/**
 * Haptic feedback utility
 *
 * Provides consistent haptic feedback throughout the app.
 * Gracefully handles environments without haptics support.
 *
 * Usage:
 * ```tsx
 * import { haptics } from '@/src/utils/haptics';
 *
 * // Light tap feedback
 * haptics.light();
 *
 * // Success feedback
 * haptics.success();
 *
 * // Error/warning feedback
 * haptics.error();
 * ```
 */

let Haptics: any = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
  Haptics = require('expo-haptics');
} catch {
  // expo-haptics not available - running in Expo Go or web
}

type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

export const haptics = {
  /**
   * Light tap feedback - for simple taps, toggles
   */
  light: () => {
    if (!Haptics) return;
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
  },

  /**
   * Medium impact - for confirming actions
   */
  medium: () => {
    if (!Haptics) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  },

  /**
   * Heavy impact - for destructive actions, important confirmations
   */
  heavy: () => {
    if (!Haptics) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
  },

  /**
   * Success feedback - for completed actions, successful operations
   */
  success: () => {
    if (!Haptics) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  },

  /**
   * Warning feedback - for warnings, caution states
   */
  warning: () => {
    if (!Haptics) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
  },

  /**
   * Error feedback - for errors, failures
   */
  error: () => {
    if (!Haptics) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  },

  /**
   * Selection feedback - for selecting items, changing tabs
   */
  selection: () => {
    if (!Haptics) return;
    try {
      Haptics.selectionAsync();
    } catch {}
  },

  /**
   * Generic haptic trigger
   */
  trigger: (type: HapticType) => {
    haptics[type]?.();
  },
};
