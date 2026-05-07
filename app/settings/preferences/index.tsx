import React from 'react';
import { View } from 'react-native';
import { useI18n } from '../../../src/i18n';
import { showAppAlert } from '../../../src/services/appAlert';
import { setPreference, usePreferences } from '../../../src/services/preferences';
import { useTheme } from '../../../src/theme';
import { SettingRow, styles } from '../shared/SettingsComponents';

export default function PreferencesSettings() {
  const theme = useTheme();
  const colors = theme.colors;
  const prefs = usePreferences();
  const { t } = useI18n();

  const pickUnits = () => {
    showAppAlert({
      title: t('settings.units'),
      message: t('common.select'),
      buttons: [
        { text: t('units.metric'), onPress: () => setPreference('units', 'metric') },
        { text: t('units.imperial'), onPress: () => setPreference('units', 'imperial') },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  const pickLanguage = () => {
    showAppAlert({
      title: t('settings.language'),
      message: t('common.select'),
      buttons: [
        { text: t('language.ptBR'), onPress: () => setPreference('language', 'pt-BR') },
        { text: t('language.en'), onPress: () => setPreference('language', 'en') },
        { text: t('language.es'), onPress: () => setPreference('language', 'es') },
        { text: t('language.fr'), onPress: () => setPreference('language', 'fr') },
        { text: t('language.de'), onPress: () => setPreference('language', 'de') },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  const pickSex = () => {
    showAppAlert({
      title: t('settings.sex'),
      message: t('common.select'),
      buttons: [
        { text: t('settings.sex.male'), onPress: () => setPreference('sex', 'male') },
        { text: t('settings.sex.female'), onPress: () => setPreference('sex', 'female') },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  return (
    <View
      style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <SettingRow
        icon="straighten"
        label={t('settings.units')}
        value={prefs.units === 'imperial' ? t('units.imperial') : t('units.metric')}
        onPress={pickUnits}
      />
      <View style={[styles.separator, { backgroundColor: colors.border }]} />
      <SettingRow
        icon="language"
        label={t('settings.language')}
        value={
          prefs.language === 'pt-BR'
            ? t('language.ptBR')
            : prefs.language === 'en'
            ? t('language.en')
            : prefs.language === 'es'
            ? t('language.es')
            : prefs.language === 'fr'
            ? t('language.fr')
            : t('language.de')
        }
        onPress={pickLanguage}
      />
      <View style={[styles.separator, { backgroundColor: colors.border }]} />
      <SettingRow
        icon="wc"
        label={t('settings.sex')}
        value={prefs.sex === 'female' ? t('settings.sex.female') : t('settings.sex.male')}
        onPress={pickSex}
      />
    </View>
  );
}
