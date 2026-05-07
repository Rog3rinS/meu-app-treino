// src/services/selectionStore.ts
import { ExerciseCatalogItem } from '../constants/exercises';

let selectedExercise: ExerciseCatalogItem | null = null;

export const SelectionStore = {
  setExercise: (item: ExerciseCatalogItem) => {
    selectedExercise = item;
  },
  getExercise: () => {
    const item = selectedExercise;
    selectedExercise = null; // Limpa para não adicionar duplicado
    return item;
  },
};
