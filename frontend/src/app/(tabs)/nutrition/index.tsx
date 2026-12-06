import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Fragment, useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '../../../api/client';
import {
  getDashboard,
  type DashboardResponse,
} from '../../../api/dashboard';
import { getColors, macroColors } from '../../../theme/colors';
import { useLanguage } from '../../../contexts/LanguageContext';

export default function NutritionScreen() {
  const isDark = useColorScheme() === 'dark';
  const { t, isRTL, isReady, language } = useLanguage();

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [needsProfile, setNeedsProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = getColors(isDark);

  const styles = createStyles(colors, isRTL);

  const loadNutrition = useCallback(async () => {
    try {
      const result = await getDashboard();
      setDashboard(result);
      setNeedsProfile(false);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 404) {
        setNeedsProfile(true);
        setError(null);
      } else {
        setError(
          err instanceof Error ? err.message : t('nutritionLoadError'),
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      void loadNutrition();
    }, [loadNutrition]),
  );

  const format = (value: number, digits = 0) =>
    new Intl.NumberFormat(language === 'fa' ? 'fa-IR' : 'en-US', {
      maximumFractionDigits: digits,
    }).format(value);

  const clampPercent = (value: number) =>
    Math.max(0, Math.min(value, 100));

  if (!isReady) {
    return <SafeAreaView style={styles.safeArea} />;
  }

  const nutrition = dashboard?.nutrition;

  const caloriePercent =
    nutrition && nutrition.calorie_target_kcal > 0
      ? clampPercent(
          (nutrition.calories_consumed_kcal /
            nutrition.calorie_target_kcal) *
            100,
        )
      : 0;

  const macroPercent = (consumed: number, target: number) =>
    target > 0 ? clampPercent((consumed / target) * 100) : 0;

  const macros = nutrition
    ? [
        {
          key: 'protein',
          label: t('protein'),
          color: macroColors.protein,
          consumed: nutrition.protein.consumed_g,
          target: nutrition.protein.target_g,
        },
        {
          key: 'carbs',
          label: t('carbs'),
          color: macroColors.carbs,
          consumed: nutrition.carbs.consumed_g,
          target: nutrition.carbs.target_g,
        },
        {
          key: 'fat',
          label: t('fat'),
          color: macroColors.fat,
          consumed: nutrition.fat.consumed_g,
          target: nutrition.fat.target_g,
        },
      ]
    : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="pie-chart-outline"
              size={26}
              color={colors.primary}
            />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>{t('nutritionTitle')}</Text>
            <Text style={styles.subtitle}>
              {t('nutritionSubtitle')}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : needsProfile ? (
          <View style={styles.stateCard}>
            <View style={styles.stateIcon}>
              <Ionicons
                name="person-add-outline"
                size={28}
                color={colors.primary}
              />
            </View>
            <Text style={styles.stateTitle}>
              {t('needProfileTitle')}
            </Text>
            <Text style={styles.stateDescription}>
              {t('needProfileDesc')}
            </Text>
            <Pressable
              onPress={() => router.navigate('/profile')}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('goToProfile')}
            >
              <Text style={styles.primaryButtonText}>
                {t('goToProfile')}
              </Text>
            </Pressable>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Ionicons
              name="alert-circle-outline"
              size={30}
              color={colors.danger}
            />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              onPress={() => {
                setIsLoading(true);
                void loadNutrition();
              }}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('retry')}
            >
              <Text style={styles.primaryButtonText}>
                {t('retry')}
              </Text>
            </Pressable>
          </View>
        ) : nutrition ? (
          <>
            <View style={styles.calorieCard}>
              <Text style={styles.cardLabel}>
                {t('dailyCalorieTarget')}
              </Text>
              <View style={styles.calorieValueRow}>
                <Text style={styles.calorieValue}>
                  {format(nutrition.calorie_target_kcal)}
                </Text>
                <Text style={styles.calorieUnit}>{t('kcal')}</Text>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${caloriePercent}%` },
                  ]}
                />
              </View>

              <View style={styles.consumedRow}>
                <View style={styles.consumedItem}>
                  <Text style={styles.consumedLabel}>
                    {t('consumed')}
                  </Text>
                  <Text style={styles.consumedValue}>
                    {format(nutrition.calories_consumed_kcal)}
                  </Text>
                </View>
                <View style={styles.consumedItem}>
                  <Text style={styles.consumedLabel}>
                    {t('remaining')}
                  </Text>
                  <Text style={styles.consumedValue}>
                    {format(nutrition.calories_remaining_kcal)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('energyBreakdown')}
              </Text>
              <View style={styles.energyCard}>
                {[
                  { key: 'bmr', label: t('bmr'), value: nutrition.bmr_kcal },
                  { key: 'tdee', label: t('tdee'), value: nutrition.tdee_kcal },
                  {
                    key: 'surplus',
                    label: t('calorieSurplus'),
                    value: nutrition.calorie_surplus_kcal,
                  },
                ].map((item, index) => (
                  <Fragment key={item.key}>
                    <View style={styles.energyItem}>
                      <Text style={styles.energyValue}>
                        {format(item.value)}
                      </Text>
                      <Text style={styles.energyUnit}>{t('kcal')}</Text>
                      <Text style={styles.energyLabel}>{item.label}</Text>
                    </View>
                    {index < 2 ? (
                      <View style={styles.energyDivider} />
                    ) : null}
                  </Fragment>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t('macroTargets')}
              </Text>
              <View style={styles.macrosCard}>
                {macros.map((macro, index) => (
                  <View
                    key={macro.key}
                    style={[
                      styles.macroRow,
                      index > 0 && styles.macroRowBordered,
                    ]}
                  >
                    <View style={styles.macroRowTop}>
                      <View style={styles.macroRowLabelWrap}>
                        <View
                          style={[
                            styles.macroDot,
                            { backgroundColor: macro.color },
                          ]}
                        />
                        <Text style={styles.macroName}>{macro.label}</Text>
                      </View>
                      <Text style={styles.macroValue}>
                        {format(macro.consumed)} / {format(macro.target)}{' '}
                        {t('grams')}
                      </Text>
                    </View>
                    <View style={styles.macroRowTrack}>
                      <View
                        style={[
                          styles.macroRowFill,
                          {
                            width: `${macroPercent(
                              macro.consumed,
                              macro.target,
                            )}%`,
                            backgroundColor: macro.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>
        ) : null}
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
    track: string;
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
    stateCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: 24,
      alignItems: 'center',
      gap: 12,
    },
    stateIcon: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stateTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
      textAlign: 'center',
    },
    stateDescription: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 20,
      textAlign: 'center',
    },
    errorText: {
      color: colors.danger,
      fontSize: 13,
      textAlign: 'center',
    },
    primaryButton: {
      marginTop: 4,
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingHorizontal: 24,
      paddingVertical: 11,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: 14,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.7,
    },
    calorieCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: 18,
      gap: 10,
    },
    cardLabel: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
      textAlign: isRTL ? 'right' : 'left',
    },
    calorieValueRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'baseline',
      gap: 8,
    },
    calorieValue: {
      color: colors.text,
      fontSize: 40,
      fontWeight: '800',
      letterSpacing: -0.8,
      fontVariant: ['tabular-nums'],
    },
    calorieUnit: {
      color: colors.muted,
      fontSize: 14,
    },
    progressTrack: {
      height: 10,
      borderRadius: 10,
      backgroundColor: colors.track,
      overflow: 'hidden',
      marginTop: 4,
    },
    progressFill: {
      height: '100%',
      borderRadius: 10,
      backgroundColor: colors.primary,
    },
    consumedRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'space-between',
      marginTop: 6,
    },
    consumedItem: {
      alignItems: isRTL ? 'flex-end' : 'flex-start',
    },
    consumedLabel: {
      color: colors.muted,
      fontSize: 11,
    },
    consumedValue: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '700',
      marginTop: 3,
    },
    section: {
      gap: 12,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
      textAlign: isRTL ? 'right' : 'left',
    },
    energyCard: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'stretch',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      paddingVertical: 16,
    },
    energyItem: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      gap: 2,
      paddingHorizontal: 6,
    },
    energyDivider: {
      width: 1,
      backgroundColor: colors.border,
      marginVertical: 6,
    },
    energyValue: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '800',
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    energyUnit: {
      color: colors.muted,
      fontSize: 10,
    },
    energyLabel: {
      color: colors.muted,
      fontSize: 10,
      textAlign: 'center',
      marginTop: 4,
    },
    macrosCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      paddingHorizontal: 16,
    },
    macroRow: {
      paddingVertical: 14,
      gap: 9,
    },
    macroRowBordered: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    macroRowTop: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    macroRowLabelWrap: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
    },
    macroDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
    },
    macroName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    macroValue: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    macroRowTrack: {
      height: 6,
      backgroundColor: colors.track,
      borderRadius: 10,
      overflow: 'hidden',
    },
    macroRowFill: {
      height: '100%',
      borderRadius: 10,
    },
  });
}
