import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { getExerciseImage } from '../constants/exerciseImageMapping';
import { getExerciseImageSource } from '../constants/exercises';
import { useI18n } from '../i18n';
import { useTheme } from '../theme';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_SIZE = Math.min(SCREEN_WIDTH * 0.85, 360);

interface ExerciseImageViewerProps {
  visible: boolean;
  exerciseId: string;
  exerciseName: string;
  onClose: () => void;
}

/**
 * Modern, clean image viewer with centered navigation
 */
export function ExerciseImageViewer({
  visible,
  exerciseId,
  exerciseName,
  onClose,
}: ExerciseImageViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { t } = useI18n();
  const themeCtx = useTheme();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const colors = themeCtx.colors;
  const accentColor = themeCtx.accent.color;

  // This modal uses a dark backdrop regardless of the app theme.
  // In light themes (e.g. purple), using theme text colors makes controls disappear.
  const overlayText = '#fff';
  const overlayTextSecondary = 'rgba(255,255,255,0.7)';
  const overlayTextMuted = 'rgba(255,255,255,0.45)';
  const navButtonBg = 'rgba(255,255,255,0.12)';

  // Reset when modal opens
  useEffect(() => {
    if (visible) {
      setCurrentIndex(0);
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ x: 0, animated: false });
      }, 50);
    }
  }, [visible]);

  // Get both images (angle 0 and 1)
  const img0 = getExerciseImage(exerciseId, 0);
  const img1 = getExerciseImage(exerciseId, 1);
  const fallback = getExerciseImageSource(exerciseId);

  const images: any[] = [];
  if (img0) images.push(img0);
  if (img1 && img1 !== img0) images.push(img1);
  if (images.length === 0 && fallback) images.push(fallback);

  const hasMultipleImages = images.length > 1;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / IMAGE_SIZE);
    if (index !== currentIndex && index >= 0 && index < images.length) {
      setCurrentIndex(index);
    }
  };

  const scrollToIndex = (index: number) => {
    if (index >= 0 && index < images.length) {
      scrollViewRef.current?.scrollTo({
        x: index * IMAGE_SIZE,
        animated: true,
      });
      setCurrentIndex(index);
    }
  };

  const goToPrevious = () => scrollToIndex(currentIndex - 1);
  const goToNext = () => scrollToIndex(currentIndex + 1);

  if (!visible) return null;

  const labels = [t('exercise.image.positionStart'), t('exercise.image.positionEnd')];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.modalContainer}>
        {/* Background tap to close */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        {/* Content Container - Vertically Centered */}
        <View style={styles.contentWrapper}>
          {/* Close Button - Top Right */}
          <Animated.View entering={FadeIn.duration(200)} style={styles.closeButtonContainer}>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              activeOpacity={0.7}
            >
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </Animated.View>

          {/* Main Content Card */}
          <Animated.View entering={FadeInDown.duration(350).springify()} style={styles.contentCard}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.exerciseName, { color: overlayText }]} numberOfLines={2}>
                {exerciseName}
              </Text>
            </View>

            {/* Image Container */}
            <View style={styles.imageContainer}>
              {images.length > 0 ? (
                <ScrollView
                  ref={scrollViewRef}
                  horizontal
                  pagingEnabled={false}
                  decelerationRate="fast"
                  snapToInterval={IMAGE_SIZE}
                  snapToAlignment="center"
                  showsHorizontalScrollIndicator={false}
                  onMomentumScrollEnd={handleScroll}
                  contentContainerStyle={styles.scrollContent}
                  scrollEventThrottle={16}
                >
                  {images.map((img, index) => (
                    <View key={index} style={styles.imageWrapper}>
                      <View style={styles.imageFrame}>
                        <Image source={img} style={styles.image} resizeMode="contain" />
                      </View>
                    </View>
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.placeholderContainer}>
                  <View style={styles.placeholderIcon}>
                    <MaterialIcons name="fitness-center" size={48} color="rgba(255,255,255,0.15)" />
                  </View>
                  <Text style={styles.placeholderText}>{t('exercise.image.unavailable')}</Text>
                </View>
              )}
            </View>

            {/* Navigation Controls - Below Image */}
            {hasMultipleImages && (
              <View style={styles.navRow}>
                <TouchableOpacity
                  style={[
                    styles.navButton,
                    { backgroundColor: navButtonBg },
                    currentIndex === 0 && styles.navButtonDisabled,
                  ]}
                  onPress={goToPrevious}
                  disabled={currentIndex === 0}
                  activeOpacity={0.7}
                >
                  <MaterialIcons
                    name="chevron-left"
                    size={28}
                    color={currentIndex === 0 ? 'rgba(255,255,255,0.25)' : overlayText}
                  />
                </TouchableOpacity>

                <View style={styles.pageIndicatorContainer}>
                  <View style={styles.pageIndicator}>
                    <Text style={[styles.pageNumber, { color: overlayText }]}>
                      {currentIndex + 1}
                    </Text>
                    <Text style={[styles.pageDivider, { color: overlayTextMuted }]}>/</Text>
                    <Text style={[styles.pageTotal, { color: overlayTextSecondary }]}>
                      {images.length}
                    </Text>
                  </View>
                  <Text style={[styles.positionLabel, { color: overlayTextSecondary }]}>
                    {labels[currentIndex]}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.navButton,
                    { backgroundColor: navButtonBg },
                    currentIndex === images.length - 1 && styles.navButtonDisabled,
                  ]}
                  onPress={goToNext}
                  disabled={currentIndex === images.length - 1}
                  activeOpacity={0.7}
                >
                  <MaterialIcons
                    name="chevron-right"
                    size={28}
                    color={
                      currentIndex === images.length - 1 ? 'rgba(255,255,255,0.25)' : overlayText
                    }
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* Dots Indicator */}
            {hasMultipleImages && (
              <View style={styles.dotsContainer}>
                {images.map((_, index) => (
                  <Pressable
                    key={index}
                    onPress={() => scrollToIndex(index)}
                    hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                  >
                    <View
                      style={[
                        styles.dot,
                        index === currentIndex
                          ? [styles.dotActive, { backgroundColor: accentColor }]
                          : styles.dotInactive,
                      ]}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
  },
  contentWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  closeButtonContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 20,
    zIndex: 100,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentCard: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 20,
  },
  exerciseName: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
    paddingHorizontal: 4,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  pageIndicatorContainer: {
    alignItems: 'center',
  },
  pageIndicator: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  pageNumber: {
    fontSize: 28,
    fontWeight: '800',
  },
  pageDivider: {
    fontSize: 20,
    marginHorizontal: 4,
    fontWeight: '300',
  },
  pageTotal: {
    fontSize: 18,
    fontWeight: '600',
  },
  positionLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  imageContainer: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  scrollContent: {
    alignItems: 'center',
  },
  imageWrapper: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageFrame: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholderText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 14,
    fontWeight: '500',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 28,
  },
  dotInactive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    width: 8,
  },
});
