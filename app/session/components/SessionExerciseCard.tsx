import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ExerciseImageViewer } from '../../../src/components/ExerciseImageViewer';
import { SetInputRow } from '../../../src/components/SetInputRow';
import { getExerciseImageSource, getExerciseName } from '../../../src/constants/exercises';
import { useI18n } from '../../../src/i18n';
import { usePreferences } from '../../../src/services/preferences';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../../src/theme';
import { unitSuffixWeight } from '../../../src/utils/units';

interface Props {
  exercise: any;
  index: number;
  colors: any;
  accentColor: string;
  onSetComplete: (
    exerciseId: string,
    label: string | undefined,
    setIndex: number,
    weight: string,
    reps: string,
  ) => void;
  onToggle?: (
    exerciseId: string,
    label: string | undefined,
    setIndex: number,
    weight: string,
    reps: string,
    done: boolean,
  ) => void;
}

export const SessionExerciseCard = ({
  exercise,
  index,
  colors,
  accentColor,
  onSetComplete,
  onToggle,
}: Props) => {
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const themeCtx = useTheme();
  const isLight = themeCtx.mode === 'light';
  const isDark = themeCtx.mode === 'dark';
  const { t } = useI18n();
  const prefs = usePreferences();
  const imageSource = getExerciseImageSource(exercise.exerciseName);
  const completedSets = (exercise._performed || []).filter((p: any) => p.isDone).length;
  const totalSets = exercise.seriesParsed.length;
  const progress = totalSets > 0 ? (completedSets / totalSets) * 100 : 0;

  const findSetByIndex = (items: any[] | undefined, setIndex: number) =>
    (items || []).find((p: any) => Number(p?.setIndex ?? p?._raw?.set_index) === setIndex);

  return (
    <View
      style={[styles.exerciseCard, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {/* Header */}
      <View style={styles.exerciseHeader}>
        <TouchableOpacity
          onPress={() => setImageViewerVisible(true)}
          activeOpacity={0.9}
          style={styles.imageContainer}
        >
          {imageSource ? (
            <Image source={imageSource} style={styles.exerciseImage} resizeMode="cover" />
          ) : (
            <View
              style={[
                styles.imagePlaceholder,
                { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#f0f0f0' },
              ]}
            >
              <MaterialIcons
                name="fitness-center"
                size={26}
                color={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.25)'}
              />
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.exerciseInfoContainer}>
          <Text style={[styles.exerciseName, { color: colors.text }]} numberOfLines={2}>
            {getExerciseName(t, exercise.exerciseName)}
          </Text>
          {/* Barra de Progresso com Contador */}
          <View style={styles.progressContainer}>
            <View style={styles.progressTrackContainer}>
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: colors.border, opacity: isLight ? 0.6 : 0.3, borderRadius: 3 },
                ]}
              />
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress}%`,
                    backgroundColor: accentColor,
                    borderWidth: 1,
                    borderColor: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)',
                    minWidth: 6,
                  },
                ]}
              />
            </View>
            <Text style={[styles.progressText, { color: colors.text }]}>
              {completedSets}/{totalSets}
            </Text>
          </View>
        </View>
      </View>

      <View style={{ height: 16 }} />

      {/* Tabela Header */}
      <View style={styles.tableHeaderRow}>
        <Text style={[styles.th, { flex: 2, color: colors.textSecondary }]}>
          {t('session.table.set')}
        </Text>
        <Text style={[styles.th, { flex: 3, color: colors.textSecondary }]}>
          {unitSuffixWeight(prefs.units).toUpperCase()}
        </Text>
        <Text style={[styles.th, { flex: 3, color: colors.textSecondary }]}>
          {t('session.table.reps')}
        </Text>
        <Text style={[styles.th, { flex: 2, color: colors.textSecondary }]}>
          {t('session.table.done')}
        </Text>
      </View>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Linhas */}
      <View style={{ gap: 8 }}>
        {exercise.seriesParsed.map((serie: any, sIndex: number) => {
          const performed = findSetByIndex(exercise._performed, sIndex);
          const history = findSetByIndex(exercise._performedHistory, sIndex);
          const historyWeightKg = Number(history?.weightKg ?? history?._raw?.weight_kg ?? 0);
          const historyReps = Number(history?.repsCount ?? history?._raw?.reps_count ?? 0);

          return (
            <SetInputRow
              key={sIndex}
              index={sIndex}
              label={serie.label}
              initialWeight={
                performed
                  ? String(performed.weightKg ?? performed?._raw?.weight_kg ?? '')
                  : undefined
              }
              initialReps={
                performed
                  ? String(performed.repsCount ?? performed?._raw?.reps_count ?? '')
                  : undefined
              }
              isCompleted={performed ? !!performed.isDone : false}
              prevResult={
                history && historyWeightKg > 0 && historyReps > 0
                  ? { weight: historyWeightKg, reps: historyReps }
                  : undefined
              }
              locked={!!(performed && performed.isDone && !exercise._sessionEditable)}
              onComplete={(kg, reps) => onSetComplete(exercise.id, serie.label, sIndex, kg, reps)}
              onToggle={
                onToggle
                  ? (kg, reps, done) => onToggle(exercise.id, serie.label, sIndex, kg, reps, done)
                  : undefined
              }
            />
          );
        })}
      </View>

      {/* Observações */}
      {exercise.observations ? (
        <View style={styles.obsRow}>
          <MaterialIcons name="info-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.obsText, { color: colors.textSecondary }]}>
            {exercise.observations}
          </Text>
        </View>
      ) : null}

      {/* Image Viewer Modal */}
      <ExerciseImageViewer
        visible={imageViewerVisible}
        exerciseId={exercise.exerciseName}
        exerciseName={getExerciseName(t, exercise.exerciseName)}
        onClose={() => setImageViewerVisible(false)}
      />
    </View>
  );
};

export default SessionExerciseCard;
const styles = StyleSheet.create({
  exerciseCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
    borderWidth: 1,
  },
  exerciseHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  imageContainer: {},
  exerciseImage: {
    width: 56,
    height: 56,
    borderRadius: 14,
  },
  imagePlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseInfoContainer: { flex: 1, marginLeft: SPACING.md, justifyContent: 'center' },
  exerciseName: { fontSize: 17, fontFamily: 'Poppins_600SemiBold', marginBottom: SPACING.xs },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: 4 },
  progressTrackContainer: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    position: 'relative',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: 11, fontFamily: 'Poppins_500Medium', minWidth: 35, textAlign: 'right' },
  tableHeaderRow: { flexDirection: 'row', paddingVertical: SPACING.xs },
  th: { fontSize: 11, fontFamily: 'Poppins_600SemiBold', textAlign: 'center', letterSpacing: 0.5 },
  divider: { height: 1, marginBottom: SPACING.sm },
  obsRow: { flexDirection: 'row', marginTop: SPACING.md, alignItems: 'center' },
  obsText: {
    marginLeft: SPACING.sm,
    fontSize: 13,
    fontFamily: 'Poppins_400Regular',
    fontStyle: 'italic',
  },
});
