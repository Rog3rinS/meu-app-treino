import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useI18n } from '../i18n';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../theme';

export type SortOption = 'name' | 'createdAt' | 'lastUsed' | 'mostUsed' | 'custom';

interface Props {
  visible: boolean;
  onClose: () => void;
  isDark: boolean; // Recebemos, mas vamos ignorar para o background

  showFavorites: boolean;
  onToggleFavorites: (val: boolean) => void;
  sortBy: SortOption;
  onSelectSort: (val: SortOption) => void;
  onOpenCustomSort?: () => void;
}

export const FilterSheet = ({
  visible,
  onClose,
  isDark,
  showFavorites,
  onToggleFavorites,
  sortBy,
  onSelectSort,
  onOpenCustomSort,
}: Props) => {
  const theme = useTheme();
  const { t } = useI18n();
  const sheetColors = {
    background: theme.colors.surface ?? '#FFFFFF',
    text: theme.colors.text,
    textSecondary: theme.colors.textSecondary ?? '#757575',
    border: theme.colors.border ?? '#E0E0E0',
    primary: theme.accent.color ?? theme.colors.icon ?? '#000000',
    buttonText: theme.colors.background ?? '#FFFFFF',
  };

  const SortItem = ({ label, value }: { label: string; value: SortOption }) => (
    <TouchableOpacity style={styles.optionRow} onPress={() => onSelectSort(value)}>
      <Text
        style={[
          styles.optionText,
          {
            color: sortBy === value ? sheetColors.text : sheetColors.textSecondary,
            fontWeight: sortBy === value ? 'bold' : 'normal',
          },
        ]}
      >
        {label}
      </Text>
      {sortBy === value && <MaterialIcons name="check" size={20} color={sheetColors.primary} />}
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.sheet, { backgroundColor: sheetColors.background }]}>
              {/* Cabeçalho */}
              <View style={styles.header}>
                <Text style={[styles.title, { color: sheetColors.text }]}>
                  {t('home.filterSheet.title')}
                </Text>
                <TouchableOpacity onPress={onClose}>
                  <MaterialIcons name="close" size={24} color={sheetColors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={[styles.divider, { backgroundColor: sheetColors.border }]} />

              {/* Apenas Favoritos */}
              <View style={styles.switchRow}>
                <Text style={[styles.optionText, { color: sheetColors.text }]}>
                  {t('home.filterSheet.onlyFavorites')}
                </Text>
                <Switch
                  value={showFavorites}
                  onValueChange={onToggleFavorites}
                  trackColor={{ false: sheetColors.border, true: sheetColors.primary }}
                  thumbColor={sheetColors.buttonText}
                  ios_backgroundColor={sheetColors.border}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: sheetColors.border }]} />

              <Text style={[styles.sectionTitle, { color: sheetColors.textSecondary }]}>
                {t('home.filterSheet.sortBy')}
              </Text>

              <SortItem label={t('home.sort.nameAZ')} value="name" />
              <SortItem label={t('home.sort.createdAt')} value="createdAt" />
              <SortItem label={t('home.sort.lastUsed')} value="lastUsed" />
              <SortItem label={t('home.sort.mostUsed')} value="mostUsed" />

              {/* Opção Personalizado com botão para abrir modal */}
              <TouchableOpacity
                style={styles.optionRow}
                onPress={() => {
                  onSelectSort('custom');
                  if (onOpenCustomSort) {
                    onClose();
                    setTimeout(() => onOpenCustomSort(), 300);
                  }
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: sortBy === 'custom' ? sheetColors.text : sheetColors.textSecondary,
                        fontWeight: sortBy === 'custom' ? 'bold' : 'normal',
                      },
                    ]}
                  >
                    {t('home.sort.custom')}
                  </Text>
                  <MaterialIcons
                    name="drag-indicator"
                    size={18}
                    color={sheetColors.textSecondary}
                    style={{ marginLeft: 8 }}
                  />
                </View>
                {sortBy === 'custom' && (
                  <MaterialIcons name="check" size={20} color={sheetColors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.applyBtn, { backgroundColor: sheetColors.primary }]}
                onPress={onClose}
              >
                <Text style={[styles.applyText, { color: sheetColors.buttonText }]}>
                  {t('home.filterSheet.apply')}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    ...SHADOWS.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.3,
  },
  divider: {
    height: 1,
    marginVertical: SPACING.md,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  optionText: {
    fontSize: 15,
    fontFamily: 'Poppins_600SemiBold',
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Poppins_700Bold',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
    letterSpacing: 1.5,
  },
  applyBtn: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.md,
  },
  applyText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    letterSpacing: 0.5,
  },
});
