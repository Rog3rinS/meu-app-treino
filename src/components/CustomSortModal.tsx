import { MaterialIcons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Routine from '../db/models/Routine';
import { useI18n } from '../i18n';
import { RADIUS, SHADOWS, SPACING, useTheme } from '../theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
  visible: boolean;
  onClose: () => void;
  routines: Routine[];
  onSaveOrder: (orderedIds: string[]) => void;
}

export const CustomSortModal = ({ visible, onClose, routines, onSaveOrder }: Props) => {
  const theme = useTheme();
  const { t } = useI18n();
  const colors = useMemo(
    () => ({
      background: theme.colors.surface,
      card: theme.colors.card,
      text: theme.colors.text,
      textSecondary: theme.colors.textSecondary,
      border: theme.colors.border,
      accent: theme.accent.color,
    }),
    [theme],
  );

  const [orderedRoutines, setOrderedRoutines] = useState<Routine[]>([]);

  // Atualiza quando as rotinas mudam ou modal abre
  useEffect(() => {
    if (visible && routines.length > 0) {
      setOrderedRoutines([...routines]);
    }
  }, [visible, routines]);

  const handleDragEnd = useCallback(({ data }: { data: Routine[] }) => {
    setOrderedRoutines(data);
  }, []);

  const handleSave = () => {
    const orderedIds = orderedRoutines.map((r) => r.id);
    console.log('Salvando ordem:', orderedIds);
    onSaveOrder(orderedIds);
    onClose();
  };

  const renderItem = useCallback(
    ({ item, drag, isActive, getIndex }: RenderItemParams<Routine>) => {
      const index = getIndex();
      return (
        <ScaleDecorator>
          <Pressable
            onLongPress={drag}
            delayLongPress={100}
            disabled={isActive}
            style={[
              styles.routineCard,
              {
                backgroundColor: isActive ? colors.accent + '15' : colors.card,
                borderColor: isActive ? colors.accent : colors.border,
              },
              isActive && SHADOWS.md,
            ]}
          >
            {/* Número da posição */}
            <View style={[styles.positionBadge, { backgroundColor: colors.accent + '20' }]}>
              <Text style={[styles.positionText, { color: colors.accent }]}>
                {(index ?? 0) + 1}
              </Text>
            </View>

            {/* Ícone de arrastar */}
            <View style={styles.dragHandle}>
              <MaterialIcons
                name="drag-indicator"
                size={28}
                color={isActive ? colors.accent : colors.textSecondary}
              />
            </View>

            {/* Info da rotina */}
            <View style={styles.routineInfo}>
              <Text style={[styles.routineName, { color: colors.text }]} numberOfLines={1}>
                {item.name}
              </Text>
              {item.isActive && (
                <View style={styles.starBadge}>
                  <MaterialIcons name="star" size={12} color="#FFD60A" />
                </View>
              )}
            </View>

            {/* Indicador de arrastar */}
            <MaterialIcons
              name="unfold-more"
              size={24}
              color={isActive ? colors.accent : colors.textSecondary}
            />
          </Pressable>
        </ScaleDecorator>
      );
    },
    [colors],
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={styles.overlay}>
          {/* Área clicável para fechar */}
          <Pressable style={styles.backdropArea} onPress={onClose} />

          {/* Sheet principal */}
          <View style={[styles.sheet, { backgroundColor: colors.background }]}>
            {/* Handle de arrastar o sheet */}
            <View style={styles.handleContainer}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <MaterialIcons name="swap-vert" size={28} color={colors.accent} />
                <View style={styles.headerTexts}>
                  <Text style={[styles.title, { color: colors.text }]}>
                    {t('home.customSort.title')}
                  </Text>
                  <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    {t('home.customSort.subtitle')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <MaterialIcons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Lista arrastável */}
            <View style={styles.listContainer}>
              <DraggableFlatList
                data={orderedRoutines}
                onDragEnd={handleDragEnd}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                activationDistance={5}
              />
            </View>

            {/* Botão grande de aplicar */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.applyBtn, { backgroundColor: colors.accent }]}
                onPress={handleSave}
                activeOpacity={0.8}
              >
                <MaterialIcons name="check" size={22} color="#000" />
                <Text style={styles.applyText}>{t('home.customSort.apply')}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelLink} onPress={onClose}>
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                  {t('common.cancel')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  backdropArea: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    height: SCREEN_HEIGHT * 0.75, // 75% da tela
    ...SHADOWS.lg,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerTexts: {
    marginLeft: SPACING.sm,
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins_700Bold',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginTop: 1,
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  divider: {
    height: 1,
    marginVertical: SPACING.md,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingBottom: SPACING.md,
  },
  routineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md + 4,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    minHeight: 72,
  },
  positionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  positionText: {
    fontSize: 13,
    fontFamily: 'Poppins_700Bold',
  },
  dragHandle: {
    paddingHorizontal: SPACING.sm,
  },
  routineInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  routineName: {
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',
    flex: 1,
  },
  starBadge: {
    marginLeft: SPACING.xs,
  },
  footer: {
    paddingTop: SPACING.md,
  },
  applyBtn: {
    flexDirection: 'row',
    paddingVertical: SPACING.md + 4,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  applyText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    letterSpacing: 0.5,
    color: '#000',
    marginLeft: SPACING.sm,
  },
  cancelLink: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  cancelText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
  },
});

export default CustomSortModal;
