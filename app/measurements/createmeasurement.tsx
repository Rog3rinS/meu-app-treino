import { MaterialIcons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { database } from '../../src/db';
import BodyMeasurement from '../../src/db/models/BodyMeasurement';
import { requireUserId, setOwnerAndTimestampsOnCreate } from '../../src/db/ownership';
import { useI18n } from '../../src/i18n';
import { showAppAlert } from '../../src/services/appAlert';
import { reportError } from '../../src/services/errorReporting';
import { usePreferences } from '../../src/services/preferences';
import { useTheme } from '../../src/theme';
import {
  lengthCmFromDisplay,
  unitSuffixLength,
  unitSuffixWeight,
  weightKgFromDisplay,
} from '../../src/utils/units';
import { createMeasurementInputSchema } from '../../src/validation/schemas';
import { validate } from '../../src/validation/validate';

// Cores do Tema

// Componente de Input Reutilizável
const MeasureInput = ({ label, value, onChange, placeholder, unitType }: any) => {
  const theme = useTheme();
  const colors = theme.colors;
  const prefs = usePreferences();
  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <View
        style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <TextInput
          style={[styles.input, { color: colors.text }]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary ?? '#555'}
          keyboardType="numeric"
        />
        <Text style={[styles.unit, { color: colors.textSecondary }]}>
          {unitType === 'weight' ? unitSuffixWeight(prefs.units) : unitSuffixLength(prefs.units)}
        </Text>
      </View>
    </View>
  );
};

export default function CreateMeasurementScreen() {
  const router = useRouter();
  const themeCtx = useTheme();
  const colors = themeCtx.colors;
  const prefs = usePreferences();
  const { t } = useI18n();

  // Estado do Formulário
  const [form, setForm] = useState({
    weight: '',
    chest: '',
    waist: '',
    abdomen: '',
    hips: '',
    arm_right: '',
    arm_left: '',
    thigh_right: '',
    thigh_left: '',
    calf_right: '',
    calf_left: '',
  });

  const updateField = (field: string, value: string) => {
    // Permite apenas números e vírgula/ponto
    const cleaned = value.replace(/[^0-9.,]/g, '');
    setForm((prev) => ({ ...prev, [field]: cleaned }));
  };

  const handleSave = async () => {
    const validation = validate(createMeasurementInputSchema, form);
    if (!validation.ok) {
      showAppAlert({
        title: t('measurement.create.validationTitle'),
        message: t('measurement.create.validationMsg'),
      });
      return;
    }

    try {
      const userId = requireUserId();
      const created = await database.write(async () => {
        const rec = await database.get<BodyMeasurement>('body_measurements').create((m) => {
          setOwnerAndTimestampsOnCreate(m, userId);
          m.measuredAt = new Date();

          const v = validation.data;

          m.weight = weightKgFromDisplay(v.weight ?? 0, prefs.units);

          m.chest = lengthCmFromDisplay(v.chest ?? 0, prefs.units);
          m.waist = lengthCmFromDisplay(v.waist ?? 0, prefs.units);
          m.abdomen = lengthCmFromDisplay(v.abdomen ?? 0, prefs.units);
          m.hips = lengthCmFromDisplay(v.hips ?? 0, prefs.units);
          m.armRight = lengthCmFromDisplay(v.arm_right ?? 0, prefs.units);
          m.armLeft = lengthCmFromDisplay(v.arm_left ?? 0, prefs.units);
          m.thighRight = lengthCmFromDisplay(v.thigh_right ?? 0, prefs.units);
          m.thighLeft = lengthCmFromDisplay(v.thigh_left ?? 0, prefs.units);
          m.calfRight = lengthCmFromDisplay(v.calf_right ?? 0, prefs.units);
          m.calfLeft = lengthCmFromDisplay(v.calf_left ?? 0, prefs.units);
        });
        return rec;
      });

      // Debug only (logs can cause noticeable stutter on Android)
      if (__DEV__) {
        try {
          console.log('Created BodyMeasurement:', (created as any)._raw || created);
        } catch {
          console.log('Created BodyMeasurement (no _raw):', created);
        }
      }

      if (router.canGoBack()) router.back();
      else router.replace('/measurements/measurements');
    } catch (e) {
      reportError(e, { scope: 'measurements.create.save' });
      showAppAlert({
        title: t('measurement.create.saveErrorTitle'),
        message: t('measurement.create.saveErrorMsg'),
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle={themeCtx.mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={themeCtx.nav.card}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: themeCtx.nav.card }]}>
        <TouchableOpacity
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/measurements/measurements')
          }
          style={styles.iconBtn}
        >
          <MaterialIcons name="close" size={24} color={colors.icon ?? colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t('measurement.create.title')}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: themeCtx.accent.color }]}
        >
          <MaterialIcons name="check" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.dateText}>
            {t('measurement.create.date', { date: new Date().toLocaleDateString(prefs.language) })}
          </Text>

          {/* Seção Principal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('measurement.create.section.general')}</Text>
            <MeasureInput
              label={t('measurement.create.field.weight')}
              value={form.weight}
              onChange={(t: string) => updateField('weight', t)}
              placeholder="00.0"
              unitType="weight"
            />
          </View>

          {/* Seção Tronco */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('measurement.create.section.trunk')}</Text>
            <MeasureInput
              label={t('measurement.create.field.chest')}
              value={form.chest}
              onChange={(t: string) => updateField('chest', t)}
              placeholder="00.0"
              unitType="length"
            />
            <MeasureInput
              label={t('measurement.create.field.waist')}
              value={form.waist}
              onChange={(t: string) => updateField('waist', t)}
              placeholder="00.0"
              unitType="length"
            />
            <MeasureInput
              label={t('measurement.create.field.abdomen')}
              value={form.abdomen}
              onChange={(t: string) => updateField('abdomen', t)}
              placeholder="00.0"
              unitType="length"
            />
            <MeasureInput
              label={t('measurement.create.field.hips')}
              value={form.hips}
              onChange={(t: string) => updateField('hips', t)}
              placeholder="00.0"
              unitType="length"
            />
          </View>

          {/* Seção Braços (Lado a Lado) */}
          <Text style={styles.sectionTitle}>{t('measurement.create.section.arms')}</Text>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <MeasureInput
                label={t('measurement.create.side.right')}
                value={form.arm_right}
                onChange={(t: string) => updateField('arm_right', t)}
                placeholder="00.0"
                unitType="length"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <MeasureInput
                label={t('measurement.create.side.left')}
                value={form.arm_left}
                onChange={(t: string) => updateField('arm_left', t)}
                placeholder="00.0"
                unitType="length"
              />
            </View>
          </View>

          {/* Seção Pernas (Lado a Lado) */}
          <Text style={styles.sectionTitle}>{t('measurement.create.section.thighs')}</Text>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <MeasureInput
                label={t('measurement.create.side.rightFem')}
                value={form.thigh_right}
                onChange={(t: string) => updateField('thigh_right', t)}
                placeholder="00.0"
                unitType="length"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <MeasureInput
                label={t('measurement.create.side.leftFem')}
                value={form.thigh_left}
                onChange={(t: string) => updateField('thigh_left', t)}
                placeholder="00.0"
                unitType="length"
              />
            </View>
          </View>

          <Text style={styles.sectionTitle}>{t('measurement.create.section.calves')}</Text>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <MeasureInput
                label={t('measurement.create.side.rightFem')}
                value={form.calf_right}
                onChange={(t: string) => updateField('calf_right', t)}
                placeholder="00.0"
                unitType="length"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <MeasureInput
                label={t('measurement.create.side.leftFem')}
                value={form.calf_left}
                onChange={(t: string) => updateField('calf_left', t)}
                placeholder="00.0"
                unitType="length"
              />
            </View>
          </View>

          <View style={{ height: 40 }} />

          <TouchableOpacity
            style={[styles.bigSaveBtn, { backgroundColor: themeCtx.accent.color }]}
            onPress={handleSave}
          >
            <Text style={[styles.bigSaveText, { color: '#FFF' }]}>
              {t('measurement.create.save')}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: Platform.OS === 'android' ? 24 : 0,
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  iconBtn: { padding: 8 },
  saveBtn: {
    padding: 8,
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: { padding: 24 },
  dateText: { textAlign: 'center', marginBottom: 24, fontSize: 16 },

  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 1,
  },

  row: { flexDirection: 'row', marginBottom: 24 },

  // Input Styles
  inputContainer: { marginBottom: 12 },
  label: { fontSize: 12, marginBottom: 4, marginLeft: 4 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontSize: 18,
    paddingVertical: 12,
    fontWeight: '600',
  },
  unit: { fontSize: 14, marginLeft: 8 },

  bigSaveBtn: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  bigSaveText: { fontWeight: 'bold', fontSize: 16 },
});
