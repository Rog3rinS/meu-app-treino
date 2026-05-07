import { MaterialIcons } from '@expo/vector-icons';
import { withObservables } from '@nozbe/watermelondb/react';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RectButton, Swipeable } from 'react-native-gesture-handler';
import { getExerciseName } from '../constants/exercises';
import Routine from '../db/models/Routine';
import RoutineExercise from '../db/models/RoutineExercise';
import { useI18n } from '../i18n';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../theme';

// Helper para formatar a data do último uso
const formatLastUsed = (
  date: Date,
  t: (key: string, params?: Record<string, string | number>) => string,
  locale: string,
): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return t('history.today');
  if (diffDays === 1) return t('history.yesterday');
  if (diffDays < 7) {
    return t(diffDays === 1 ? 'routine.lastUsed.daysAgo_one' : 'routine.lastUsed.daysAgo_other', {
      count: diffDays,
    });
  }
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return t(weeks === 1 ? 'routine.lastUsed.weeksAgo_one' : 'routine.lastUsed.weeksAgo_other', {
      count: weeks,
    });
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return t(months === 1 ? 'routine.lastUsed.monthsAgo_one' : 'routine.lastUsed.monthsAgo_other', {
      count: months,
    });
  }
  return date.toLocaleDateString(locale, { day: '2-digit', month: 'short' });
};

interface Props {
  routine: Routine;
  exercises: RoutineExercise[];
  onPress: (routine: Routine) => void;
  onEdit: (routine: Routine) => void;
  onToggleFavorite: (routine: Routine) => void;
  onLongPress?: (routine: Routine) => void;
  onDelete?: (routine: Routine) => void;
}

const RoutineItem = ({
  routine,
  exercises,
  onPress,
  onEdit,
  onToggleFavorite,
  onLongPress,
  onDelete,
}: Props) => {
  const theme = useTheme();
  const isDark = theme.mode === 'dark';
  const { t, locale } = useI18n();

  const keyOrFallback = React.useCallback(
    (key: string, fallback: string) => {
      const value = t(key);
      return value === key ? fallback : value;
    },
    [t],
  );

  const colors = {
    cardBg: theme.colors.card,
    gradientStart: isDark
      ? theme.colors.surfaceElevated ?? '#1A1A1A'
      : theme.colors.cardGradientStart ?? '#FFFFFF',
    gradientEnd: isDark
      ? theme.colors.surface ?? '#141414'
      : theme.colors.cardGradientEnd ?? '#F8F8FA',
    textPrimary: theme.colors.text,
    textSecondary: theme.colors.textSecondary,
    border: isDark ? theme.colors.borderSubtle ?? 'rgba(255,255,255,0.08)' : theme.colors.border,
    chipBg: isDark ? 'rgba(255,255,255,0.08)' : theme.colors.surface,
    chipText: theme.colors.textSecondary,
    iconDefault: theme.colors.iconMuted ?? theme.colors.textSecondary,
    starActive: '#FFD60A',
    starInactive: theme.colors.border,
    accentGlow: theme.accent.color,
  };

  // Helpers visuais
  const exerciseNames = exercises.map((e) => getExerciseName(t, e.exerciseName));
  const previewText =
    exerciseNames.length > 0
      ? exerciseNames.slice(0, 3).join(' • ') +
        (exerciseNames.length > 3 ? ' +' + (exerciseNames.length - 3) : '')
      : t('routine.tapToAddExercises');

  const renderRightActions = (progress: any, dragX: any) => {
    const trans =
      progress && progress.interpolate
        ? progress.interpolate({ inputRange: [0, 1], outputRange: [48, 0] })
        : 0;
    return (
      <RectButton
        style={styles.rightAction}
        onPress={() => onDelete && onDelete(routine)}
        accessibilityRole="button"
        accessibilityLabel={t('common.delete')}
        accessibilityHint={keyOrFallback('routine.deleteHint', 'Excluir esta rotina')}
      >
        <Animated.View style={[styles.rightActionInner, { transform: [{ translateX: trans }] }]}>
          <LinearGradient colors={['#FF453A', '#FF3B30']} style={styles.deleteIconBox}>
            <MaterialIcons name="delete" size={18} color="#fff" accessible={false} />
          </LinearGradient>
          <Animated.Text style={styles.rightActionText}>{t('common.delete')}</Animated.Text>
        </Animated.View>
      </RectButton>
    );
  };

  // Visual do card baseado no modo
  const hasAccentBorder = isDark && routine.isActive;
  const cardBorderColor = hasAccentBorder ? colors.accentGlow : colors.border;
  const cardTextColor = colors.textPrimary;

  return (
    <View style={[styles.wrapper, SHADOWS.md, hasAccentBorder && SHADOWS.glow(colors.accentGlow)]}>
      <Swipeable renderRightActions={renderRightActions} overshootRight={false}>
        <TouchableOpacity
          onPress={() => onPress(routine)}
          onLongPress={() => onLongPress && onLongPress(routine)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={routine.name}
          accessibilityHint={keyOrFallback('routine.openHint', 'Abrir esta rotina')}
          style={[styles.card, { borderColor: cardBorderColor }]}
        >
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          >
            {/* Indicador de Favorito (Barra lateral) */}
            {routine.isActive && (
              <View style={[styles.favoriteIndicator, { backgroundColor: colors.accentGlow }]} />
            )}

            <View style={styles.content}>
              {/* Header: Título + Ações */}
              <View style={styles.headerRow}>
                <View style={styles.titleWrapper}>
                  <Text style={[styles.title, { color: cardTextColor }]} numberOfLines={1}>
                    {routine.name}
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    onPress={() => onToggleFavorite(routine)}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    style={styles.actionBtn}
                    accessibilityRole="button"
                    accessibilityLabel={
                      routine.isActive
                        ? keyOrFallback('routine.unfavorite', 'Remover favorito')
                        : keyOrFallback('routine.favorite', 'Marcar como favorito')
                    }
                  >
                    <MaterialIcons
                      name={routine.isActive ? 'star' : 'star-outline'}
                      size={22}
                      color={routine.isActive ? colors.starActive : colors.iconDefault}
                      accessible={false}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => onEdit(routine)}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    style={[styles.actionBtn, { marginLeft: 8 }]}
                    accessibilityRole="button"
                    accessibilityLabel={keyOrFallback('routine.edit', 'Editar rotina')}
                  >
                    <MaterialIcons
                      name="edit"
                      size={20}
                      color={colors.iconDefault}
                      accessible={false}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Preview dos exercícios */}
              <Text style={[styles.preview, { color: colors.textSecondary }]}>{previewText}</Text>

              {/* Chips informativos */}
              <View style={styles.chipsRow}>
                <View style={[styles.chip, { backgroundColor: colors.chipBg }]}>
                  <MaterialIcons
                    name="fitness-center"
                    size={13}
                    color={theme.accent.color}
                    accessible={false}
                  />
                  <Text style={[styles.chipText, { color: colors.chipText }]}>
                    {t(
                      exercises.length === 1
                        ? 'routine.exerciseCount_one'
                        : 'routine.exerciseCount_other',
                      { count: exercises.length },
                    )}
                  </Text>
                </View>

                <View
                  style={[styles.chip, { backgroundColor: colors.chipBg, marginLeft: SPACING.sm }]}
                >
                  <MaterialIcons
                    name="schedule"
                    size={13}
                    color={colors.chipText}
                    accessible={false}
                  />
                  <Text style={[styles.chipText, { color: colors.chipText }]}>
                    {routine.lastUsed
                      ? formatLastUsed(routine.lastUsed, t, locale)
                      : t('routine.lastUsed.never')}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Swipeable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardGradient: {
    borderRadius: RADIUS.lg - 1,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  favoriteIndicator: {
    width: 4,
    borderTopLeftRadius: RADIUS.lg,
    borderBottomLeftRadius: RADIUS.lg,
  },
  content: {
    flex: 1,
    padding: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  titleWrapper: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.3,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    padding: SPACING.xs,
  },
  preview: {
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.sm,
  },
  chipText: {
    fontSize: 11,
    fontFamily: 'Poppins_600SemiBold',
    marginLeft: SPACING.xs,
    letterSpacing: 0.1,
  },
  rightAction: {
    backgroundColor: '#FF453A',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    width: 100,
    marginVertical: SPACING.sm,
    marginLeft: SPACING.sm,
    borderRadius: RADIUS.md,
    ...SHADOWS.lg,
  },
  rightActionInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
  },
  rightActionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: SPACING.sm,
    letterSpacing: 0.2,
  },
  deleteIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const enhance = withObservables(['routine'], ({ routine }: { routine: Routine }) => ({
  routine,
  exercises: routine.exercises.observe(),
}));

export default enhance(React.memo(RoutineItem));
