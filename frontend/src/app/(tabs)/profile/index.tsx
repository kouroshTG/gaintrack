import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getProfile,
  saveProfile,
  type ActivityLevel,
  type FitnessGoal,
  type Gender,
  type UserProfileInput,
} from '../../../api/profile';
import { getColors } from '../../../theme/colors';
import { useLanguage } from '../../../contexts/LanguageContext';

const ACTIVITY_LEVELS: ActivityLevel[] = [
  'sedentary',
  'light',
  'moderate',
  'active',
  'very_active',
];

const GOALS: FitnessGoal[] = [
  'weight_gain',
  'muscle_gain',
  'maintenance',
];

function normalizeNumberInput(value: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';

  return value
    .replace(/[۰-۹]/g, (digit) =>
      String(persianDigits.indexOf(digit)),
    )
    .replace(/[٠-٩]/g, (digit) =>
      String(arabicDigits.indexOf(digit)),
    )
    .replace(/[٫،]/g, '.')
    .replace(',', '.')
    .replace(/[^0-9.]/g, '');
}

export default function ProfileScreen() {
  const isDark = useColorScheme() === 'dark';
  const { t, isRTL, textAlign, isReady } = useLanguage();

  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [currentWeight, setCurrentWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [activityLevel, setActivityLevel] =
    useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<FitnessGoal>('weight_gain');

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = getColors(isDark);

  const styles = createStyles(colors, isRTL);

  const loadProfile = useCallback(async () => {
    try {
      const profile = await getProfile();

      if (profile) {
        setAge(String(profile.age));
        setHeight(String(profile.height_cm));
        setCurrentWeight(String(profile.current_weight_kg));
        setTargetWeight(String(profile.target_weight_kg));
        setGender(profile.gender);
        setActivityLevel(profile.activity_level);
        setGoal(profile.goal);
      }

      setError(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : t('profileLoadError'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  const handleSave = async () => {
    const parsedAge = Number(normalizeNumberInput(age.trim()));
    const parsedHeight = Number(normalizeNumberInput(height.trim()));
    const parsedCurrent = Number(
      normalizeNumberInput(currentWeight.trim()),
    );
    const parsedTarget = Number(
      normalizeNumberInput(targetWeight.trim()),
    );

    const isValid =
      Number.isFinite(parsedAge) &&
      parsedAge > 0 &&
      parsedAge <= 120 &&
      Number.isFinite(parsedHeight) &&
      parsedHeight > 0 &&
      parsedHeight <= 250 &&
      Number.isFinite(parsedCurrent) &&
      parsedCurrent > 0 &&
      parsedCurrent <= 500 &&
      Number.isFinite(parsedTarget) &&
      parsedTarget > 0 &&
      parsedTarget <= 500;

    if (!isValid) {
      Alert.alert(t('invalidProfile'));
      return;
    }

    const payload: UserProfileInput = {
      age: Math.round(parsedAge),
      gender,
      height_cm: parsedHeight,
      current_weight_kg: parsedCurrent,
      target_weight_kg: parsedTarget,
      activity_level: activityLevel,
      goal,
    };

    setIsSaving(true);

    try {
      await saveProfile(payload);
      Alert.alert(t('profileSaved'));
    } catch (err: unknown) {
      Alert.alert(
        t('profileSaveError'),
        err instanceof Error ? err.message : t('profileSaveError'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const renderNumberField = (
    label: string,
    value: string,
    onChange: (next: string) => void,
    unit: string,
  ) => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldInputRow}>
        <TextInput
          style={[styles.fieldInput, { textAlign }]}
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.muted}
          accessibilityLabel={label}
        />
        <Text style={styles.fieldUnit}>{unit}</Text>
      </View>
    </View>
  );

  const renderChips = <T extends string>(
    options: { value: T; label: string }[],
    selected: T,
    onSelect: (value: T) => void,
  ) => (
    <View style={styles.chips}>
      {options.map((option) => {
        const isActive = option.value === selected;

        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(option.value)}
            style={[
              styles.chip,
              isActive && styles.chipActive,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[
                styles.chipText,
                isActive && styles.chipTextActive,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  if (!isReady) {
    return <SafeAreaView style={styles.safeArea} />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="person-outline"
              size={26}
              color={colors.primary}
            />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>{t('profileTitle')}</Text>
            <Text style={styles.subtitle}>
              {t('profileSubtitle')}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <View style={styles.formCard}>
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={colors.danger}
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGrid}>
              {renderNumberField(
                t('age'),
                age,
                setAge,
                t('years'),
              )}
              {renderNumberField(
                t('height'),
                height,
                setHeight,
                t('centimeter'),
              )}
              {renderNumberField(
                t('currentWeight'),
                currentWeight,
                setCurrentWeight,
                t('kilograms'),
              )}
              {renderNumberField(
                t('goalWeight'),
                targetWeight,
                setTargetWeight,
                t('kilograms'),
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t('gender')}</Text>
              {renderChips<Gender>(
                [
                  { value: 'male', label: t('male') },
                  { value: 'female', label: t('female') },
                ],
                gender,
                setGender,
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                {t('activityLevel')}
              </Text>
              {renderChips<ActivityLevel>(
                ACTIVITY_LEVELS.map((level) => ({
                  value: level,
                  label: t(
                    level === 'very_active' ? 'veryActive' : level,
                  ),
                })),
                activityLevel,
                setActivityLevel,
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>
                {t('fitnessGoal')}
              </Text>
              {renderChips<FitnessGoal>(
                GOALS.map((item) => ({
                  value: item,
                  label:
                    item === 'weight_gain'
                      ? t('weightGain')
                      : item === 'muscle_gain'
                        ? t('muscleGain')
                        : t('maintenance'),
                })),
                goal,
                setGoal,
              )}
            </View>

            <Pressable
              onPress={handleSave}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.saveButton,
                (pressed || isSaving) && styles.saveButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('saveProfile')}
            >
              {isSaving ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={20}
                    color={colors.onPrimary}
                  />
                  <Text style={styles.saveButtonText}>
                    {t('saveProfile')}
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    border: string;
    primary: string;
    onPrimary: string;
    primarySoft: string;
    input: string;
    success: string;
    danger: string;
  },
  isRTL: boolean,
) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 20,
      paddingBottom: 40,
      gap: 16,
    },
    header: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 4,
    },
    headerIcon: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerText: {
      flex: 1,
      gap: 4,
    },
    title: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '800',
      letterSpacing: -0.4,
      textAlign: isRTL ? 'right' : 'left',
    },
    subtitle: {
      color: colors.muted,
      fontSize: 13,
      textAlign: isRTL ? 'right' : 'left',
    },
    loadingContainer: {
      paddingVertical: 60,
      alignItems: 'center',
    },
    formCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: 18,
      gap: 18,
    },
    errorBox: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
      borderColor: colors.danger,
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
    },
    errorText: {
      color: colors.danger,
      flex: 1,
      fontSize: 12,
      textAlign: isRTL ? 'right' : 'left',
    },
    fieldGrid: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    field: {
      width: '47%',
      flexGrow: 1,
      gap: 7,
    },
    fieldLabel: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
      textAlign: isRTL ? 'right' : 'left',
    },
    fieldInputRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 12,
    },
    fieldInput: {
      flex: 1,
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
      paddingVertical: 11,
      fontVariant: ['tabular-nums'],
    },
    fieldUnit: {
      color: colors.muted,
      fontSize: 12,
    },
    section: {
      gap: 9,
    },
    sectionLabel: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      textAlign: isRTL ? 'right' : 'left',
    },
    chips: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      flexGrow: 1,
      minWidth: '22%',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 11,
      paddingHorizontal: 10,
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
    chipTextActive: {
      color: colors.onPrimary,
    },
    saveButton: {
      minHeight: 52,
      borderRadius: 15,
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
    },
    saveButtonPressed: {
      opacity: 0.7,
    },
    saveButtonText: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
  });
}
