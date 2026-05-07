import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';
import { useI18n } from '../../src/i18n';
import { useTheme } from '../../src/theme';

export default function PrivacyPolicyScreen() {
  const theme = useTheme();
  const { t } = useI18n();
  const colors = theme.colors;
  const router = useRouter();

  const keyOrFallback = React.useCallback(
    (key: string, fallback: string) => {
      const value = t(key);
      return value === key ? fallback : value;
    },
    [t],
  );

  const externalUrl = process.env.EXPO_PUBLIC_LEGAL_URL_PRIVACY;

  React.useEffect(() => {
    if (!externalUrl) return;
    (async () => {
      try {
        await Linking.openURL(externalUrl);
      } finally {
        // Return to previous screen after redirect attempt.
        // (If user comes back from browser, they won't be stuck here.)
        if (router.canGoBack()) router.back();
        else router.replace('/settings/settings');
      }
    })();
  }, [externalUrl, router]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: keyOrFallback('settings.row.privacyPolicy', 'Política de Privacidade'),
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
        }}
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <ActivityIndicator color={theme.accent.color} />
        <Text style={{ color: colors.textSecondary, marginTop: 12, textAlign: 'center' }}>
          {keyOrFallback('legal.opening', 'Abrindo no navegador…')}
        </Text>
        {!externalUrl ? (
          <Text style={{ color: colors.textSecondary, marginTop: 8, textAlign: 'center' }}>
            {keyOrFallback(
              'legal.missingUrl',
              'URL não configurada. Defina EXPO_PUBLIC_LEGAL_URL_PRIVACY.',
            )}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
