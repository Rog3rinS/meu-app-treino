import { Q } from '@nozbe/watermelondb';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { database } from '../../../src/db';
import { useI18n } from '../../../src/i18n';
import { showAppAlert } from '../../../src/services/appAlert';
import { useAuth } from '../../../src/services/auth';
import { reportError } from '../../../src/services/errorReporting';
import { useIsPro } from '../../../src/services/pro';
import { syncIfPro } from '../../../src/services/sync';
import { useTheme } from '../../../src/theme';
import { SettingRow, styles } from '../shared/SettingsComponents';

export default function DataSettings() {
  const router = useRouter();
  const theme = useTheme();
  const colors = theme.colors;
  const { t } = useI18n();
  const isPro = useIsPro();
  const { session } = useAuth();

  const handleCloudSync = async () => {
    try {
      if (!isPro) {
        showAppAlert({
          title: t('data.cloudSync.proOnlyTitle'),
          message: t('data.cloudSync.proOnlyMsg'),
          buttons: [
            { text: t('common.close'), style: 'cancel' },
            { text: t('settings.proBanner.upgrade'), onPress: () => router.push('/pro') },
          ],
        });
        return;
      }

      const r = await syncIfPro();
      if (!r) return;
      showAppAlert({
        title: t('data.cloudSync'),
        message: t('common.ok'),
        buttons: [{ text: t('common.close') }],
      });
    } catch (e: any) {
      reportError(e, { scope: 'settings.data.cloudSync' });
      showAppAlert({
        title: t('common.error'),
        message: t('common.unexpectedError'),
        buttons: [{ text: t('common.close') }],
      });
    }
  };

  const handleResetConfig = () => {
    showAppAlert({
      title: t('data.reset.title'),
      message: t('data.reset.message'),
      buttons: [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('data.reset.action'),
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                '@gymbro:pushEnabled',
                '@gymbro:haptics',
                '@gymbro:isPro',
                '@gymbro:units',
                '@gymbro:language',
                '@gymbro:weekStart',
              ]);
              showAppAlert({ title: t('data.reset.doneTitle'), message: t('data.reset.doneMsg') });
            } catch (err) {
              reportError(err, { scope: 'settings.data.resetConfig' });
              showAppAlert({ title: t('common.error'), message: t('data.reset.errorMsg') });
            }
          },
        },
      ],
    });
  };

  const handleDeleteAll = () => {
    showAppAlert({
      title: t('data.deleteAll.title'),
      message: t('data.deleteAll.message'),
      buttons: [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('data.deleteAll.action'),
          style: 'destructive',
          onPress: async () => {
            try {
              const userId = session?.user?.id;
              if (!userId) {
                showAppAlert({
                  title: t('common.error'),
                  message: t('common.unexpectedError'),
                  buttons: [{ text: t('common.close') }],
                });
                return;
              }

              // Delete ONLY the current account's workout data.
              // Do not clear AsyncStorage here (keeps display name + preferences).
              // Avoid unsafeResetDatabase() because it crashes with mounted subscribers.
              await database.write(async () => {
                const performedSets = await database
                  .get('performed_sets')
                  .query(Q.where('user_id', userId))
                  .fetch();
                const workoutSessions = await database
                  .get('workout_sessions')
                  .query(Q.where('user_id', userId))
                  .fetch();
                const routineExercises = await database
                  .get('routine_exercises')
                  .query(Q.where('user_id', userId))
                  .fetch();
                const routines = await database
                  .get('routines')
                  .query(Q.where('user_id', userId))
                  .fetch();
                const bodyMeasurements = await database
                  .get('body_measurements')
                  .query(Q.where('user_id', userId))
                  .fetch();

                const prepareDelete = (m: any) =>
                  isPro ? m.prepareMarkAsDeleted() : m.prepareDestroyPermanently();

                await database.batch(
                  ...performedSets.map(prepareDelete),
                  ...workoutSessions.map(prepareDelete),
                  ...routineExercises.map(prepareDelete),
                  ...routines.map(prepareDelete),
                  ...bodyMeasurements.map(prepareDelete),
                );
              });

              // Best-effort: if PRO+sync is enabled, push deletions so data doesn't reappear.
              if (isPro) {
                try {
                  await syncIfPro();
                } catch (e) {
                  reportError(e, { scope: 'settings.data.deleteAll.sync' });
                }
              }

              showAppAlert({
                title: t('data.deleteAll.doneTitle'),
                message: t('data.deleteAll.doneMsg'),
              });
            } catch (err) {
              reportError(err, { scope: 'settings.data.deleteAll' });
              showAppAlert({ title: t('common.error'), message: t('data.deleteAll.errorMsg') });
            }
          },
        },
      ],
    });
  };

  return (
    <View
      style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <SettingRow
        icon="cloud-sync"
        label={t('data.cloudSync')}
        subtitle={t('data.cloudSync.subtitle')}
        onPress={handleCloudSync}
        showChevron={false}
      />
      <View style={[styles.separator, { backgroundColor: colors.border }]} />
      <SettingRow
        icon="settings-backup-restore"
        label={t('data.resetConfig')}
        onPress={handleResetConfig}
      />
      <View style={[styles.separator, { backgroundColor: colors.border }]} />
      <SettingRow
        icon="delete-forever"
        label={t('data.deleteAll')}
        isDestructive
        onPress={handleDeleteAll}
      />
    </View>
  );
}
