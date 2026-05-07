/**
 * Example: Exercise Image Gallery Component
 *
 * This example shows how to use the new exercise image system
 * to display multiple angles of an exercise.
 */

import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getExerciseImage, getExerciseImages } from '../constants/exerciseImageMapping';
import { getExerciseImageSource } from '../constants/exercises';

interface ExerciseImageGalleryProps {
  exerciseId: string;
  width?: number;
  height?: number;
}

/**
 * Component that shows both angles of an exercise with swipe/tap navigation
 */
export function ExerciseImageGallery({
  exerciseId,
  width = 300,
  height = 300,
}: ExerciseImageGalleryProps) {
  const [currentAngle, setCurrentAngle] = useState<0 | 1>(0);

  // Get both images
  const img0 = getExerciseImage(exerciseId, 0);
  const img1 = getExerciseImage(exerciseId, 1);

  // Fallback to legacy system if new images not found
  const fallbackImage = getExerciseImageSource(exerciseId);

  const hasMultipleAngles = img0 && img1;
  const displayImage = currentAngle === 0 ? img0 || fallbackImage : img1 || img0 || fallbackImage;

  const toggleAngle = () => {
    setCurrentAngle((prev) => (prev === 0 ? 1 : 0));
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={hasMultipleAngles ? toggleAngle : undefined}
        disabled={!hasMultipleAngles}
      >
        <Image
          source={displayImage || require('../../assets/images/placeholder.png')}
          style={[styles.image, { width, height }]}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {hasMultipleAngles && (
        <View style={styles.indicators}>
          <View style={[styles.indicator, currentAngle === 0 && styles.indicatorActive]} />
          <View style={[styles.indicator, currentAngle === 1 && styles.indicatorActive]} />
        </View>
      )}
    </View>
  );
}

/**
 * Simple component that shows just the primary exercise image
 * (same as before, but now with automatic new system + fallback)
 */
export function ExerciseImageSimple({
  exerciseId,
  width = 200,
  height = 200,
}: ExerciseImageGalleryProps) {
  // This function already handles new system + fallback automatically!
  const image = getExerciseImageSource(exerciseId);

  return (
    <Image
      source={image || require('../../assets/images/placeholder.png')}
      style={[styles.image, { width, height }]}
      resizeMode="contain"
    />
  );
}

/**
 * Component that shows all available images in a horizontal scroll
 */
export function ExerciseImageCarousel({
  exerciseId,
  width = 250,
  height = 250,
}: ExerciseImageGalleryProps) {
  const images = getExerciseImages(exerciseId);

  // Fallback if no images found
  if (images.length === 0) {
    const fallback = getExerciseImageSource(exerciseId);
    if (fallback) images.push(fallback);
  }

  if (images.length === 0) {
    return (
      <View style={[styles.placeholder, { width, height }]}>
        <Text>No image available</Text>
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carousel}>
      {images.map((img, index) => (
        <Image
          key={index}
          source={img}
          style={[styles.carouselImage, { width, height }]}
          resizeMode="contain"
        />
      ))}
    </ScrollView>
  );
}

/**
 * Example usage in a screen:
 *
 * import { ExerciseImageGallery } from '@/components/ExerciseImageGallery';
 *
 * function ExerciseDetailScreen({ exerciseId }) {
 *   return (
 *     <View>
 *       <ExerciseImageGallery exerciseId={exerciseId} />
 *     </View>
 *   );
 * }
 */

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  indicators: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 6,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
  },
  indicatorActive: {
    backgroundColor: '#007AFF',
  },
  carousel: {
    flexDirection: 'row',
  },
  carouselImage: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginRight: 12,
  },
  placeholder: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
