import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { getExerciseImageSource } from '../constants/exercises';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../theme';
import { ExerciseImageViewer } from './ExerciseImageViewer';

export type SerieLabel =
  | 'aquecimento'
  | 'preparatoria'
  | 'seriePrincipal'
  | 'serieDeReducao'
  | 'falha'
  | 'dropSet';

export interface SerieTemplate {
  label: SerieLabel;
}

interface Props {
  exerciseId?: string;
  exerciseName: string;
  series: SerieTemplate[];
  observations?: string;
  isFirst: boolean;
  isLast: boolean;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddSet: () => void;
  onRemoveSet: (index: number) => void;
  onChangeLabel: (index: number, label: SerieLabel) => void;
  onChangeObservations: (text: string) => void;
}

const LABEL_CONFIG: Record<
  SerieLabel,
  { label: string; color: string; icon: keyof typeof MaterialIcons.glyphMap }
> = {
  aquecimento: { label: 'Aquecimento', color: '#FFA726', icon: 'local-fire-department' },
  preparatoria: { label: 'Preparatória', color: '#29B6F6', icon: 'keyboard-arrow-up' },
  seriePrincipal: { label: 'Série Principal', color: '#757575', icon: 'fitness-center' },
  serieDeReducao: { label: 'Série de Redução', color: '#66BB6A', icon: 'keyboard-arrow-down' },
  falha: { label: 'Falha', color: '#EF5350', icon: 'flash-on' },
  dropSet: { label: 'Drop Set', color: '#AB47BC', icon: 'arrow-downward' },
};

export default function ExerciseEditCard({
  exerciseId,
  exerciseName,
  series,
  observations,
  isFirst,
  isLast,
  onRemove,
  onMoveUp,
  onMoveDown,
  onAddSet,
  onRemoveSet,
  onChangeLabel,
  onChangeObservations,
}: Props) {
  const [modalVisible, setModalVisible] = useState(false);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [activeSetIndex, setActiveSetIndex] = useState<number | null>(null);
  const themeCtx = useTheme();
  const colors = themeCtx.colors;
  const accent = themeCtx.accent;
  const isDark = themeCtx.mode === 'dark';
  const imageSource = getExerciseImageSource(exerciseId || '');

  const openLabelSelector = (index: number) => {
    setActiveSetIndex(index);
    setModalVisible(true);
  };

  const handleSelectLabel = (label: SerieLabel) => {
    if (activeSetIndex !== null) onChangeLabel(activeSetIndex, label);
    setModalVisible(false);
    setActiveSetIndex(null);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.borderSubtle ?? colors.border },
      ]}
    >
      <View style={styles.cardContent}>
        {/* 1. Header */}
        <View style={styles.headerRow}>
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
                  size={24}
                  color={isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.25)'}
                />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
              {exerciseName}
            </Text>
          </View>

          <View style={styles.dragHandleContainer}>
            <TouchableOpacity
              onPress={onMoveUp}
              disabled={isFirst}
              style={{ opacity: isFirst ? 0.3 : 1, padding: 4 }}
            >
              <MaterialIcons name="keyboard-arrow-up" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onMoveDown}
              disabled={isLast}
              style={{ opacity: isLast ? 0.3 : 1, padding: 4 }}
            >
              <MaterialIcons name="keyboard-arrow-down" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 16 }} />

        {/* 2. Lista de Séries */}
        <View style={styles.seriesList}>
          {series.map((serie, index) => {
            const config = LABEL_CONFIG[serie.label] || LABEL_CONFIG.seriePrincipal;
            return (
              <View key={index} style={styles.serieRow}>
                {/* Texto "Série X" mais próximo */}
                <View style={styles.serieIndexContainer}>
                  <Text style={[styles.serieIndexText, { color: colors.text }]}>
                    Série {index + 1}
                  </Text>
                </View>

                {/* Dropdown */}
                <TouchableOpacity
                  style={[
                    styles.dropdownButton,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.borderSubtle ?? colors.border,
                    },
                  ]}
                  onPress={() => openLabelSelector(index)}
                >
                  <MaterialIcons
                    name={config.icon}
                    size={18}
                    color={config.color}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.dropdownText, { color: colors.text }]} numberOfLines={1}>
                    {config.label}
                  </Text>
                  <MaterialIcons
                    name="arrow-drop-down"
                    size={22}
                    color={colors.textSecondary}
                    style={{ marginLeft: 'auto' }}
                  />
                </TouchableOpacity>

                {/* Remover */}
                <TouchableOpacity onPress={() => onRemoveSet(index)} style={styles.removeSetBtn}>
                  <MaterialIcons
                    name="remove-circle-outline"
                    size={22}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* 3. Botão Adicionar Série (Bloco Grande) */}
        <TouchableOpacity
          style={[styles.addSerieBlockButton, { backgroundColor: accent.color }]}
          onPress={onAddSet}
          activeOpacity={0.7}
        >
          <MaterialIcons name="add" size={20} color="#000" />
          <Text style={styles.addSerieBlockText}>ADICIONAR SÉRIE</Text>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: colors.borderSubtle ?? colors.border }]} />

        {/* 4. Observações e Delete */}
        <View style={styles.footerRow}>
          <TextInput
            style={[styles.inputObs, { color: colors.text }]}
            placeholder="Observações..."
            placeholderTextColor={colors.textSecondary}
            value={observations}
            onChangeText={onChangeObservations}
          />
          <TouchableOpacity onPress={onRemove} style={styles.deleteExerciseBtn}>
            <MaterialIcons name="delete-outline" size={24} color="#EF5350" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                <FlatList
                  data={Object.keys(LABEL_CONFIG) as SerieLabel[]}
                  keyExtractor={(item) => item}
                  renderItem={({ item }) => {
                    const cfg = LABEL_CONFIG[item];
                    const isSelected =
                      activeSetIndex !== null && series[activeSetIndex]?.label === item;
                    return (
                      <TouchableOpacity
                        style={[
                          styles.modalItem,
                          { borderBottomColor: colors.borderSubtle ?? colors.border },
                          isSelected && { backgroundColor: accent.color + '20' },
                        ]}
                        onPress={() => handleSelectLabel(item)}
                      >
                        <MaterialIcons name={cfg.icon} size={20} color={cfg.color} />
                        <Text
                          style={[
                            styles.modalItemText,
                            { color: colors.text, fontWeight: isSelected ? '600' : '400' },
                          ]}
                        >
                          {cfg.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Image Viewer Modal */}
      <ExerciseImageViewer
        visible={imageViewerVisible}
        exerciseId={exerciseId || ''}
        exerciseName={exerciseName}
        onClose={() => setImageViewerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardContent: { padding: SPACING.md },

  // Header
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  imageContainer: {
    marginRight: SPACING.md,
  },
  exerciseImage: {
    width: 52,
    height: 52,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: { flex: 1 },
  title: { fontSize: 15, fontFamily: 'Poppins_600SemiBold' },
  dragHandleContainer: { alignItems: 'center', justifyContent: 'center', marginLeft: SPACING.xs },

  // Séries
  seriesList: { marginBottom: SPACING.sm },
  serieRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },

  serieIndexContainer: { width: 60, marginRight: SPACING.xs },
  serieIndexText: { fontSize: 13, fontFamily: 'Poppins_500Medium' },

  dropdownButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  dropdownText: { fontSize: 12, marginLeft: SPACING.xs, fontFamily: 'Poppins_500Medium' },
  removeSetBtn: { padding: SPACING.xs, marginLeft: SPACING.xs },

  // Botão Adicionar Série Grande
  addSerieBlockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.sm,
    paddingVertical: SPACING.sm,
    width: '100%',
  },
  addSerieBlockText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: '#000',
    marginLeft: SPACING.xs,
    letterSpacing: 0.5,
  },

  divider: { height: 1, marginVertical: SPACING.md },

  // Rodapé
  footerRow: { flexDirection: 'row', alignItems: 'center' },
  inputObs: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Poppins_400Regular',
    paddingVertical: SPACING.xs,
  },
  deleteExerciseBtn: { padding: SPACING.xs, marginLeft: SPACING.xs },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.xs,
    elevation: 5,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
  },
  modalItemText: { fontSize: 15, marginLeft: SPACING.md, fontFamily: 'Poppins_400Regular' },
});
