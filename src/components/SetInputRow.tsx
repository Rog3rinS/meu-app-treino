import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useI18n } from '../i18n';
import { usePreferences } from '../services/preferences';
import { useTheme } from '../theme';
import { parseUserNumber } from '../utils/number';
import {
  unitSuffixWeight,
  weightDisplayFromKg,
  weightKgFromDisplay,
  weightPlaceholder,
} from '../utils/units';
import { SerieLabel } from './ExerciseEditCard'; // Reutilizando tipagem

interface Props {
  index: number;
  label: SerieLabel;
  prevResult?: { weight: number; reps: number }; // Histórico
  onComplete?: (weight: string, reps: string) => void;
  onToggle?: (weight: string, reps: string, done: boolean) => void;
  initialWeight?: string;
  initialReps?: string;
  isCompleted?: boolean;
  locked?: boolean; // quando true, proíbe edição (ex: sessão antiga)
}

export const SetInputRow = ({
  index,
  label,
  prevResult,
  onComplete,
  onToggle,
  initialWeight,
  initialReps,
  isCompleted = false,
  locked = false,
}: Props) => {
  const [weight, setWeight] = useState(initialWeight || '');
  const [reps, setReps] = useState(initialReps || '');
  const [done, setDone] = useState(isCompleted);

  const theme = useTheme();
  const prefs = usePreferences();
  const { t } = useI18n();

  // Sincroniza estado quando as props mudam
  useEffect(() => {
    if (initialWeight !== undefined && initialWeight !== null) {
      if (prefs.units === 'imperial') {
        const kg = parseUserNumber(initialWeight);
        const lb = weightDisplayFromKg(kg, 'imperial');
        setWeight(lb ? String(Math.round(lb)) : '');
      } else {
        setWeight(initialWeight);
      }
    }
    if (initialReps !== undefined && initialReps !== null) setReps(initialReps);
  }, [initialWeight, initialReps, prefs.units]);

  // Atualiza apenas o estado 'done' quando o prop isCompleted muda
  useEffect(() => {
    setDone(isCompleted);
  }, [isCompleted]);

  console.log('[SetInputRow] render', {
    index,
    initialWeight,
    initialReps,
    isCompleted,
    locked,
    done,
  });
  // Map label semantic to theme-aware colors
  const getLabelColor = () => {
    switch (label) {
      case 'aquecimento':
        return theme.colors.primary ?? theme.colors.icon;
      case 'preparatoria':
        return theme.accent.color ?? theme.colors.icon;
      case 'serieDeReducao':
        return theme.accent.color ?? theme.colors.icon;
      case 'falha':
        return theme.colors.textSecondary ?? theme.colors.icon;
      case 'dropSet':
        return theme.colors.border ?? theme.colors.icon;
      default:
        return theme.colors.text;
    }
  };

  const getLabelText = () => {
    switch (label) {
      case 'seriePrincipal':
        return `${index + 1}`;
      case 'aquecimento':
        return 'A';
      case 'preparatoria':
        return 'P';
      case 'serieDeReducao':
        return 'R';
      case 'falha':
        return 'F';
      case 'dropSet':
        return 'D';
      default:
        return `${index + 1}`;
    }
  };

  const handleCheck = () => {
    // se estiver bloqueado, ainda permitimos desmarcar (para correção UX)
    if (locked && !done) return; // não permite alteração se bloqueado e ainda não estiver marcado
    if (done) {
      // permite desmarcar independentemente de campos preenchidos
      setDone(false);
      console.log('[SetInputRow] uncheck -> calling onToggle', { index, weight, reps });
      onToggle?.(weight, reps, false);
      return;
    }

    // Ao marcar como feito requer peso e reps
    if (weight && reps) {
      setDone(true);
      // Usamos apenas onToggle para evitar dupla inserção (onComplete + onToggle)
      console.log('[SetInputRow] check -> calling onToggle', { index, weight, reps });
      const displayW = parseUserNumber(weight);
      const weightKg = weightKgFromDisplay(displayW, prefs.units);
      onToggle?.(String(weightKg), reps, true);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* 1. Label da Série */}
        <View style={styles.colLabel}>
          <Text style={[styles.labelText, { color: getLabelColor() }]}>{getLabelText()}</Text>
        </View>

        {/* 2. Input KG */}
        <View style={styles.colInput}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.mode === 'dark' ? theme.colors.surface : '#FAFAFA',
                color: theme.colors.text,
                borderColor: theme.colors.border,
              },
              (done || locked) && {
                backgroundColor: theme.mode === 'dark' ? 'rgba(74, 222, 128, 0.15)' : '#F1F8E9',
                color: theme.mode === 'dark' ? '#4ADE80' : '#33691E',
              },
            ]}
            placeholder={weightPlaceholder(prefs.units)}
            placeholderTextColor={theme.colors.textSecondary ?? '#BDBDBD'}
            keyboardType="numeric"
            value={weight}
            onChangeText={setWeight}
            editable={!done && !locked}
          />
        </View>

        {/* 3. Input Reps */}
        <View style={styles.colInput}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.mode === 'dark' ? theme.colors.surface : '#FAFAFA',
                color: theme.colors.text,
                borderColor: theme.colors.border,
              },
              (done || locked) && {
                backgroundColor: theme.mode === 'dark' ? 'rgba(74, 222, 128, 0.15)' : '#F1F8E9',
                color: theme.mode === 'dark' ? '#4ADE80' : '#33691E',
              },
            ]}
            placeholder={t('common.repsShort')}
            placeholderTextColor={theme.colors.textSecondary ?? '#BDBDBD'}
            keyboardType="numeric"
            value={reps}
            onChangeText={setReps}
            editable={!done && !locked}
          />
        </View>

        {/* 4. Check Button */}
        <View style={styles.colCheck}>
          <TouchableOpacity
            onPress={handleCheck}
            onLongPress={() => {
              console.log('[SetInputRow] longPress -> force toggle', { index, done });
              // Force toggle regardless of possible touch overlay issues
              if (locked) return;
              const newDone = !done;
              setDone(newDone);
              if (newDone) {
                const displayW = parseUserNumber(weight);
                const weightKg = weightKgFromDisplay(displayW, prefs.units);
                onToggle?.(String(weightKg), reps, true);
              } else {
                onToggle?.(weight, reps, false);
              }
            }}
          >
            <MaterialIcons
              name={done ? 'check-circle' : 'check-circle-outline'}
              size={28}
              color={
                done
                  ? theme.accent.color ?? '#66BB6A'
                  : locked
                  ? theme.colors.textSecondary ?? '#BDBDBD'
                  : theme.colors.icon ?? '#757575'
              }
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Texto de Histórico (Igual ao seu Flutter: "Última vez: ...") */}
      {prevResult && (
        <View style={styles.historyRow}>
          <MaterialIcons name="history" size={12} color="#9E9E9E" />
          <Text style={styles.historyText}>
            {t('session.lastTime', {
              weight: Math.round(weightDisplayFromKg(prevResult.weight, prefs.units)),
              unit: unitSuffixWeight(prefs.units),
              reps: prevResult.reps,
            })}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  colLabel: { flex: 2, alignItems: 'center' },
  labelText: { fontSize: 16, fontWeight: 'bold' },

  colInput: { flex: 3, paddingHorizontal: 4 },
  input: {
    textAlign: 'center',
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
    fontWeight: '600',
  },

  colCheck: { flex: 2, alignItems: 'center' },

  historyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  historyText: {
    fontSize: 12,
    color: '#9E9E9E',
    fontStyle: 'italic',
    marginLeft: 4,
  },
});
