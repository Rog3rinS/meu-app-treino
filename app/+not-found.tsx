import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Text, useThemeColor, View } from '@/components/Themed';

import { useI18n } from '../src/i18n';

export default function NotFoundScreen() {
  const { t } = useI18n();
  const tintColor = useThemeColor({}, 'tint');

  return (
    <>
      <Stack.Screen options={{ title: t('notFound.title') }} />
      <View style={styles.container}>
        <Text style={styles.title}>{t('notFound.message')}</Text>

        <Link href="/" style={styles.link}>
          <Text style={[styles.linkText, { color: tintColor }]}>{t('notFound.goHome')}</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 14,
  },
});
