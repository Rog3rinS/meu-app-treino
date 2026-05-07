import React from 'react';
import { View } from 'react-native';
import { useI18n } from '../../../src/i18n';
import { showAppAlert } from '../../../src/services/appAlert';
import { setPreference, usePreferences } from '../../../src/services/preferences';
import { useTheme } from '../../../src/theme';
import { SettingRow, styles } from '../shared/SettingsComponents';

export default function NotificationsSettings() {
  const theme = useTheme();
  const colors = theme.colors;
  const prefs = usePreferences();
  const { t } = useI18n();

  const pickReminderTime = () => {
    showAppAlert({
      title: t('settings.workoutReminder'),
      message: t('common.select'),
      buttons: [
        { text: '06:00', onPress: () => setPreference('reminderTime', '06:00') },
        { text: '07:00', onPress: () => setPreference('reminderTime', '07:00') },
        { text: '08:00', onPress: () => setPreference('reminderTime', '08:00') },
        { text: '12:00', onPress: () => setPreference('reminderTime', '12:00') },
        { text: '17:00', onPress: () => setPreference('reminderTime', '17:00') },
        { text: '18:00', onPress: () => setPreference('reminderTime', '18:00') },
        { text: '19:00', onPress: () => setPreference('reminderTime', '19:00') },
        { text: '20:00', onPress: () => setPreference('reminderTime', '20:00') },
        {
          text: t('common.disable'),
          onPress: () => setPreference('reminderTime', 'disabled'),
          style: 'destructive',
        },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  return (
    <View
      style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <SettingRow
        icon="notifications"
        label={t('settings.generalNotifications')}
        hasToggle
        isToggled={prefs.pushEnabled}
        onToggle={(v) => setPreference('pushEnabled', v)}
      />
      <View style={[styles.separator, { backgroundColor: colors.border }]} />
      <SettingRow
        icon="timer"
        label={t('settings.workoutReminder')}
        value={prefs.reminderTime === 'disabled' ? t('common.disable') : prefs.reminderTime}
        onPress={pickReminderTime}
      />
      <View style={[styles.separator, { backgroundColor: colors.border }]} />
      <SettingRow
        icon="vibration"
        label={t('settings.haptics')}
        hasToggle
        isToggled={prefs.haptics}
        onToggle={(v) => setPreference('haptics', v)}
      />
    </View>
  );
}
