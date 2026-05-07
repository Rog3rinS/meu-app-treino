import { MaterialIcons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ExerciseImageViewer } from '../../src/components/ExerciseImageViewer';
import {
  EXERCISE_CATALOG,
  ExerciseCatalogItem,
  getExerciseImageSource,
  getExerciseMuscleLabel,
  getExerciseName,
} from '../../src/constants/exercises';
import { useI18n } from '../../src/i18n';
import { SelectionStore } from '../../src/services/selectionStore';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../../src/theme';

const CATEGORIES: { id: string; labelKey: string }[] = [
  { id: 'all', labelKey: 'common.all' },
  { id: 'chest', labelKey: 'muscle.chest' },
  { id: 'back', labelKey: 'muscle.back' },
  { id: 'legs', labelKey: 'muscle.legs' },
  { id: 'shoulders', labelKey: 'muscle.shoulders' },
  { id: 'biceps', labelKey: 'muscle.biceps' },
  { id: 'triceps', labelKey: 'muscle.triceps' },
  { id: 'forearms', labelKey: 'muscle.forearms' },
  { id: 'calves', labelKey: 'muscle.calves' },
  { id: 'abs', labelKey: 'muscle.abs' },
];

export default function SelectExerciseScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseCatalogItem | null>(null);
  const theme = useTheme();
  const colors = theme.colors;
  const isDark = theme.mode === 'dark';
  const { t } = useI18n();

  // Lógica de Filtragem (Nome E Categoria)
  const filtered = EXERCISE_CATALOG.filter((ex) => {
    const localizedName = getExerciseName(t, ex.id);
    const nameMatch = localizedName.toLowerCase().includes(search.toLowerCase());
    const catMatch = selectedCategory === 'all' || ex.muscleId === selectedCategory;
    return nameMatch && catMatch;
  });

  const handleSelect = (item: ExerciseCatalogItem) => {
    SelectionStore.setExercise(item);
    if (router.canGoBack()) router.back();
    else router.replace('/routine/create');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: t('exercise.select.title'),
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
        }}
      />
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={colors.background}
      />

      <View style={[styles.headerContainer, { borderBottomColor: colors.border }]}>
        {/* Barra de Busca */}
        <View style={styles.searchWrapperOuter}>
          <View
            style={[
              styles.searchWrapper,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <MaterialIcons
              name="search"
              size={22}
              color={colors.textSecondary}
              style={styles.searchIcon}
            />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={t('exercise.select.searchPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />

            {!!search && (
              <TouchableOpacity
                onPress={() => setSearch('')}
                style={[styles.clearBtn, { backgroundColor: colors.surface }]}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
              >
                <MaterialIcons name="close" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filtros Horizontais (Pills) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScroll}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.filterChip,
                  isActive && styles.filterChipActive,
                  {
                    backgroundColor: isActive ? colors.surface : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text
                  style={[
                    styles.filterText,
                    isActive
                      ? { color: colors.text, fontWeight: '700' }
                      : { color: colors.textSecondary },
                  ]}
                >
                  {t(cat.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Lista de Resultados */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const imageSource = getExerciseImageSource(item.id);
          return (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => handleSelect(item)}
              activeOpacity={0.9}
            >
              <TouchableOpacity
                onPress={() => {
                  setSelectedExercise(item);
                  setImageViewerVisible(true);
                }}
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

              <View style={styles.infoBox}>
                <Text style={[styles.exerciseName, { color: colors.text }]} numberOfLines={2}>
                  {getExerciseName(t, item.id)}
                </Text>
                <Text style={[styles.muscleText, { color: colors.textSecondary }]}>
                  {getExerciseMuscleLabel(t, item.id)}
                </Text>
              </View>

              <View style={styles.selectIndicator}>
                <MaterialIcons name="chevron-right" size={24} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {t('exercise.select.empty')}
            </Text>
          </View>
        }
      />

      {/* Image Viewer Modal */}
      {selectedExercise && (
        <ExerciseImageViewer
          visible={imageViewerVisible}
          exerciseId={selectedExercise.id}
          exerciseName={getExerciseName(t, selectedExercise.id)}
          onClose={() => {
            setImageViewerVisible(false);
            setSelectedExercise(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  headerContainer: {
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  searchWrapperOuter: {
    paddingHorizontal: 16,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    height: 52,
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15 },
  clearBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },

  filtersScroll: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  filterChipActive: {},
  filterText: {
    fontWeight: '500',
    fontSize: 14,
  },
  filterTextActive: {
    fontWeight: '700',
  },

  listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.lg,
    marginBottom: 10,
    overflow: 'hidden',
    minHeight: 72,
    borderWidth: 1,
    ...SHADOWS.sm,
  },
  imageContainer: {
    marginLeft: 12,
    marginVertical: 10,
  },
  exerciseImage: {
    width: 50,
    height: 50,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoBox: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600',
  },
  muscleText: {
    fontSize: 13,
    marginTop: 4,
  },
  selectIndicator: {
    paddingRight: 12,
  },
  emptyState: { alignItems: 'center', marginTop: 40 },
  emptyText: { fontSize: 16 },
});
