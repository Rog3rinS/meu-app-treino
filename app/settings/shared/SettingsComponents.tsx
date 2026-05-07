import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useI18n } from '../../../src/i18n';
import { showAppAlert } from '../../../src/services/appAlert';
import { getFontScaleMultiplier, usePreferences } from '../../../src/services/preferences';
import { useTheme } from '../../../src/theme';

export const COLORS = {
  bg: '#000000',
  card: '#1C1C1E',
  accent: '#4ADE80',
  cyan: '#00F5D4',
  danger: '#FF453A',
  text: '#FFFFFF',
  textSec: '#9E9E9E',
  border: '#333333',
};

export const SectionTitle = ({ title }: { title: string }) => {
  const theme = useTheme();
  const prefs = usePreferences();
  const fs = getFontScaleMultiplier(prefs.fontSize);
  return (
    <Text
      style={[
        styles.sectionTitle,
        { color: theme.colors.textSecondary, fontSize: styles.sectionTitle.fontSize * fs },
      ]}
    >
      {title}
    </Text>
  );
};

interface SettingRowProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  value?: string;
  subtitle?: string;
  isDestructive?: boolean;
  isLocked?: boolean;
  hasToggle?: boolean;
  isToggled?: boolean;
  onToggle?: (val: boolean) => void;
  onPress?: () => void;
  showChevron?: boolean;
}

export const SettingRow = ({
  icon,
  label,
  value,
  subtitle,
  isDestructive,
  isLocked,
  hasToggle,
  isToggled,
  onToggle,
  onPress,
  showChevron = true,
}: SettingRowProps) => {
  const theme = useTheme();
  const prefs = usePreferences();
  const fs = getFontScaleMultiplier(prefs.fontSize);
  const { t } = useI18n();
  const dangerColor = theme.colors.error ?? '#FF453A';
  const handlePress = () => {
    if (isLocked) {
      showAppAlert({ title: t('pro.lockTitle'), message: t('pro.lockMsg') });
      return;
    }
    if (onPress) onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.row, { backgroundColor: theme.colors.card }, isLocked && { opacity: 0.5 }]}
      onPress={hasToggle ? () => onToggle && onToggle(!isToggled) : handlePress}
      activeOpacity={hasToggle ? 1 : 0.7}
      disabled={!onPress && !hasToggle && !isLocked}
      accessibilityRole={hasToggle ? 'switch' : 'button'}
      accessibilityLabel={label}
      accessibilityHint={subtitle}
      accessibilityState={{
        disabled: (!onPress && !hasToggle && !isLocked) || isLocked,
        checked: hasToggle ? !!isToggled : undefined,
      }}
    >
      <View style={styles.rowLeft}>
        <View style={[styles.iconBox, isDestructive && styles.iconBoxDestructive]}>
          <MaterialIcons
            name={isLocked ? 'lock' : icon}
            size={20}
            color={
              isDestructive
                ? dangerColor
                : isLocked
                ? theme.accent.color ?? theme.colors.icon
                : theme.colors.text
            }
            accessible={false}
          />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={[
              styles.rowLabel,
              { color: theme.colors.text, fontSize: styles.rowLabel.fontSize * fs },
              isDestructive && { color: dangerColor },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {label}
          </Text>
          {subtitle && (
            <Text
              style={[
                styles.rowSubtitle,
                { color: theme.colors.textSecondary, fontSize: styles.rowSubtitle.fontSize * fs },
              ]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.rowRight}>
        {value && (
          <Text
            style={[
              styles.rowValue,
              { color: theme.colors.textSecondary, fontSize: styles.rowValue.fontSize * fs },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {value}
          </Text>
        )}

        {hasToggle ? (
          <Switch
            trackColor={{
              false: theme.colors.border ?? '#333',
              true: theme.accent.color ?? theme.colors.icon,
            }}
            thumbColor={isToggled ? theme.colors.buttonText ?? '#fff' : '#f4f3f4'}
            ios_backgroundColor={theme.colors.border ?? '#333'}
            onValueChange={onToggle}
            value={isToggled}
            disabled={isLocked}
            accessibilityLabel={label}
          />
        ) : (
          showChevron && (
            <MaterialIcons name="chevron-right" size={24} color={theme.colors.border} />
          )
        )}
      </View>
    </TouchableOpacity>
  );
};

export const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  backBtn: { padding: 8, borderRadius: 12 },

  content: { padding: 20, paddingBottom: 60 },

  // Account Card
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
  },
  avatarText: { fontSize: 20, fontWeight: 'bold' },
  accountName: { fontSize: 18, fontWeight: 'bold' },
  accountStatus: { fontSize: 14 },

  // Pro Banner
  proBanner: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.cyan,
    shadowColor: COLORS.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  proTitle: { color: '#FFF', fontWeight: '900', fontSize: 20, fontStyle: 'italic' },
  proSubtitle: { color: COLORS.textSec, fontSize: 12, marginTop: 4 },
  proBtn: {
    backgroundColor: COLORS.cyan,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  proBtnText: { color: '#000', fontWeight: 'bold', fontSize: 12 },

  // Typography
  sectionTitle: {
    color: COLORS.textSec,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 1,
    marginTop: 8,
  },
  footerText: { textAlign: 'center', color: '#333', marginTop: 20, fontSize: 12, marginBottom: 20 },

  // Cards & Rows
  sectionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  separator: { height: 1, marginLeft: 52 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 0 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconBoxDestructive: { backgroundColor: 'rgba(255, 69, 58, 0.1)' },
  rowLabel: { fontSize: 16, fontWeight: '500' },
  rowSubtitle: { fontSize: 12, marginTop: 2 },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    maxWidth: '46%',
    flexShrink: 0,
    marginLeft: 12,
  },
  rowValue: { fontSize: 14, marginRight: 8, flexShrink: 1, flexGrow: 1, textAlign: 'right' },
});

// Provide a harmless default export so expo-router doesn't treat this file
// as a missing-route component. This component is intentionally empty.
export default function SettingsComponentsHidden() {
  return null;
}
