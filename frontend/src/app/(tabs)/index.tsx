import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { router, useIsFocused } from 'expo-router';
import {
  ActivityIndicator,
  Animated,
  useColorScheme,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { getColors, macroColors } from '../../theme/colors';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { getDashboard } from '../../api/dashboard';
import type { DashboardResponse } from '../../api/dashboard';
import { ApiError } from '../../api/client';

const GOAL_WEIGHT_KG = 75;

export default function DashboardScreen() {
  const isDark = useColorScheme() === 'dark';
  const { t, isRTL, direction, textAlign, isReady, language } = useLanguage();
  const isFocused = useIsFocused();
  const colors = getColors(isDark);

  const styles = createStyles(colors, isRTL);

  const [fadeAnim] = useState(() => new Animated.Value(1));
  const hasMounted = useRef(false);

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [profileMissing, setProfileMissing] = useState(false);
const [reloadKey, setReloadKey] = useState(0);

useEffect(() => {
  if (!isFocused) return;

  let isActive = true;

  getDashboard()
    .then((result) => {
      if (isActive) {
        setDashboard(result);
        setError(null);
        setProfileMissing(false);
      }
    })
    .catch((err: unknown) => {
      if (isActive) {
        setProfileMissing(err instanceof ApiError && err.status === 404);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dashboard.',
        );
      }
    })
    .finally(() => {
      if (isActive) {
        setIsLoading(false);
      }
    });

  return () => {
    isActive = false;
  };
}, [reloadKey, isFocused]);

  useEffect(() => {
    if (!isReady) return;

    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    fadeAnim.setValue(0);

    const animation = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [language, isReady, fadeAnim]);

  if (!isReady) {
    return <SafeAreaView style={styles.safeArea} />;
  }

  const nutrition = dashboard?.nutrition;
  const weight = dashboard?.weight.latest_weight;
  const progress = dashboard?.weight.progress;

  const currentWeight = weight?.weight_kg ?? null;

  const remainingGoal =
    currentWeight !== null
      ? Math.max(GOAL_WEIGHT_KG - currentWeight, 0)
      : null;

  const weightProgress =
    currentWeight !== null && currentWeight < GOAL_WEIGHT_KG
      ? Math.max(
          0,
          Math.min(
            ((currentWeight - (progress?.first_weight_kg ?? currentWeight)) /
              (GOAL_WEIGHT_KG - (progress?.first_weight_kg ?? currentWeight))) *
              100,
            100,
          ),
        )
      : currentWeight !== null && currentWeight >= GOAL_WEIGHT_KG
        ? 100
        : 0;

  const calorieProgress =
    nutrition && nutrition.calorie_target_kcal > 0
      ? Math.min(
          (nutrition.calories_consumed_kcal /
            nutrition.calorie_target_kcal) *
            100,
          100,
        )
      : 0;

  const macroProgress = (consumed: number, target: number) =>
    target > 0 ? Math.min((consumed / target) * 100, 100) : 0;

  const formatNumber = (value: number) =>
    new Intl.NumberFormat(language === 'fa' ? 'fa-IR' : 'en-US', {
      maximumFractionDigits: 1,
    }).format(value);

  const formatText = (template: string, value: string | number) =>
    template.replace('{value}', String(value));

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Animated.View
        style={{
          flex: 1,
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 0],
              }),
            },
          ],
        }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.greeting}>{t('greeting')}</Text>
              <Text style={styles.subtitle}>{t('welcome')}</Text>
            </View>

            <View style={styles.headerActions}>
              <LanguageSwitcher />

              <View style={styles.avatar}>
                <Text style={styles.avatarText}>G</Text>
              </View>
            </View>
          </View>

          {isLoading && !dashboard ? (
            <View style={styles.stateCard}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.stateText}>
                {t('dashboardLoading')}
              </Text>
            </View>
          ) : profileMissing && !dashboard ? (
            <View style={styles.stateCard}>
              <Ionicons
                name="person-add-outline"
                size={40}
                color={colors.primary}
              />

              <Text style={styles.stateTitle}>
                {t('profileRequiredTitle')}
              </Text>

              <Text style={styles.stateDescription}>
                {t('profileRequiredBody')}
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={() => router.push('/profile')}
              >
                <Text style={styles.retryButtonText}>
                  {t('createProfile')}
                </Text>
              </Pressable>
            </View>
          ) : error && !dashboard ? (
            <View style={styles.stateCard}>
              <Text style={styles.errorText}>
                {t('dashboardError')}
              </Text>

              <Text style={styles.stateDescription}>{error}</Text>

              <Pressable
                style={styles.retryButton}
		onPress={() => {
		  setIsLoading(true);
	 	  setError(null);
	 	  setReloadKey((current) => current + 1);
		}}
                disabled={isLoading}
              >
                <Text style={styles.retryButtonText}>
                  {isLoading ? t('dashboardLoading') : t('retry')}
                </Text>
              </Pressable>
            </View>
          ) : dashboard && nutrition ? (
            <>
              {isLoading && (
                <View style={styles.refreshIndicator}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              )}

              <View style={styles.weightCard}>
                <Text style={styles.cardLabel}>
                  {t('currentWeight')}
                </Text>

                <View
                  style={[
                    styles.weightRow,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <Text style={styles.weightValue}>
                    {currentWeight !== null
                      ? formatNumber(currentWeight)
                      : '--'}
                  </Text>
                  <Text style={styles.weightUnit}>
                    {isRTL ? 'کیلوگرم' : 'kg'}
                  </Text>
                </View>

                <View style={styles.weightDivider} />

                <View
                  style={[
                    styles.goalRow,
                    {
                      flexDirection:
                        direction === 'rtl' ? 'row-reverse' : 'row',
                    },
                  ]}
                >
                  <View style={styles.goalInfo}>
                    <Text style={styles.goalLabel}>
                      {t('goalWeight')}
                    </Text>
                    <Text style={styles.goalValue}>
                      {formatNumber(GOAL_WEIGHT_KG)} kg
                    </Text>
                  </View>

                  <View style={styles.goalBadge}>
                    <Text style={styles.goalBadgeText}>
                      {remainingGoal !== null
                        ? formatText(
                            t('remainingGoal'),
                            formatNumber(remainingGoal),
                          )
                        : t('weightUnavailable')}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.progressTrack,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${weightProgress}%` },
                    ]}
                  />
                </View>

                <Text style={styles.progressCaption}>
                  {progress
                    ? `${formatNumber(progress.weight_change_kg)} kg`
                    : t('weightJourney')}
                </Text>
              </View>

              <View
                style={[
                  styles.sectionHeader,
                  {
                    flexDirection:
                      direction === 'rtl' ? 'row-reverse' : 'row',
                  },
                ]}
              >
                <Text style={styles.sectionTitle}>
                  {t('todayNutrition')}
                </Text>
                <Text style={styles.sectionHint}>
                  {t('dailyGoal')}
                </Text>
              </View>

              <View style={styles.calorieCard}>
                <Text style={styles.cardLabel}>
                  {t('consumedCalories')}
                </Text>

                <View
                  style={[
                    styles.calorieRow,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <Text style={styles.calorieValue}>
                    {formatNumber(nutrition.calories_consumed_kcal)}
                  </Text>
                  <Text style={styles.calorieTarget}>
                    {' '}
                    / {formatNumber(nutrition.calorie_target_kcal)} kcal
                  </Text>
                </View>

                <View
                  style={[
                    styles.progressTrack,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${calorieProgress}%` },
                    ]}
                  />
                </View>

                <Text style={styles.remainingText}>
                  {formatText(
                    t('caloriesRemaining'),
                    formatNumber(nutrition.calories_remaining_kcal),
                  )}
                </Text>
              </View>

              <View style={styles.macrosCard}>
                {(
                  [
                    { key: 'protein', color: macroColors.protein, data: nutrition.protein },
                    { key: 'carbs', color: macroColors.carbs, data: nutrition.carbs },
                    { key: 'fat', color: macroColors.fat, data: nutrition.fat },
                  ] as const
                ).map((item, index) => (
                  <View
                    key={item.key}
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
                            { backgroundColor: item.color },
                          ]}
                        />
                        <Text style={styles.macroRowLabel}>
                          {t(item.key)}
                        </Text>
                      </View>
                      <Text style={styles.macroRowValue}>
                        {formatNumber(item.data.consumed_g)} /{' '}
                        {formatNumber(item.data.target_g)} g
                      </Text>
                    </View>
                    <View style={styles.macroRowTrack}>
                      <View
                        style={[
                          styles.macroRowFill,
                          {
                            width: `${macroProgress(
                              item.data.consumed_g,
                              item.data.target_g,
                            )}%`,
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.sectionHeader}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { textAlign },
                  ]}
                >
                  {t('todayActivity')}
                </Text>
              </View>

              <View
                style={[
                  styles.activityCard,
                  {
                    flexDirection:
                      direction === 'rtl' ? 'row-reverse' : 'row',
                  },
                ]}
              >
                <View style={styles.activityIcon}>
                  <Ionicons
                    name="restaurant-outline"
                    size={20}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle}>
                    {dashboard.food_summary.total_logs === 0
                      ? t('noFoodLogged')
                      : `${formatNumber(
                          dashboard.food_summary.total_logs,
                        )} ${isRTL ? 'وعده ثبت شده' : 'food logs recorded'}`}
                  </Text>
                  <Text style={styles.activitySubtitle}>
                    {t('logMeals')}
                  </Text>
                </View>
              </View>
            </>
          ) : null}
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

function createStyles(
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    primary: string;
    onPrimary: string;
    border: string;
    track: string;
    error: string;
  },
  isRTL: boolean,
) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      padding: 20,
      paddingBottom: 40,
      gap: 20,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerText: {
      flex: 1,
      alignItems: isRTL ? 'flex-end' : 'flex-start',
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    greeting: {
      color: colors.text,
      fontSize: 26,
      fontWeight: '800',
      textAlign: isRTL ? 'right' : 'left',
    },
    subtitle: {
      color: colors.muted,
      fontSize: 14,
      marginTop: 5,
      textAlign: isRTL ? 'right' : 'left',
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarText: {
      color: colors.onPrimary,
      fontSize: 22,
      fontWeight: '800',
    },
    weightCard: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardLabel: {
      color: colors.muted,
      fontSize: 14,
      textAlign: isRTL ? 'right' : 'left',
    },
    weightRow: {
      alignItems: 'baseline',
      justifyContent: 'flex-start',
      marginTop: 8,
    },
    weightValue: {
      color: colors.text,
      fontSize: 48,
      fontWeight: '800',
    },
    weightUnit: {
      color: colors.muted,
      fontSize: 15,
      marginHorizontal: 8,
    },
    weightDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 18,
    },
    goalRow: {
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalInfo: {
      alignItems: isRTL ? 'flex-end' : 'flex-start',
    },
    goalLabel: {
      color: colors.muted,
      fontSize: 12,
      textAlign: isRTL ? 'right' : 'left',
    },
    goalValue: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '700',
      marginTop: 4,
      textAlign: isRTL ? 'right' : 'left',
    },
    goalBadge: {
      backgroundColor: colors.background,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
    },
    goalBadgeText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '700',
      textAlign: 'center',
    },
    progressTrack: {
      height: 9,
      backgroundColor: colors.track,
      borderRadius: 10,
      marginTop: 18,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: 10,
    },
    progressCaption: {
      color: colors.muted,
      fontSize: 11,
      marginTop: 9,
      textAlign: isRTL ? 'right' : 'left',
    },
    sectionHeader: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: '800',
      textAlign: isRTL ? 'right' : 'left',
    },
    sectionHint: {
      color: colors.muted,
      fontSize: 12,
      textAlign: isRTL ? 'left' : 'right',
    },
    calorieCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
    },
    calorieRow: {
      alignItems: 'baseline',
      marginTop: 8,
    },
    calorieValue: {
      color: colors.text,
      fontSize: 36,
      fontWeight: '800',
    },
    calorieTarget: {
      color: colors.muted,
      fontSize: 14,
    },
    remainingText: {
      color: colors.muted,
      fontSize: 12,
      marginTop: 10,
      textAlign: isRTL ? 'right' : 'left',
    },
    macrosCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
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
    macroRowLabel: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    macroRowValue: {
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
    activityCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    activityIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.background,
      justifyContent: 'center',
      alignItems: 'center',
    },
    activityInfo: {
      flex: 1,
      marginLeft: isRTL ? 0 : 12,
      marginRight: isRTL ? 12 : 0,
    },
    activityTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      textAlign: isRTL ? 'right' : 'left',
    },
    activitySubtitle: {
      color: colors.muted,
      fontSize: 12,
      marginTop: 5,
      textAlign: isRTL ? 'right' : 'left',
    },
    stateCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 28,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    stateText: {
      color: colors.text,
      fontSize: 14,
    },
    stateTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
      textAlign: 'center',
    },
    stateDescription: {
      color: colors.muted,
      fontSize: 12,
      textAlign: 'center',
    },
    errorText: {
      color: colors.error,
      fontSize: 15,
      fontWeight: '700',
    },
    retryButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 11,
      borderRadius: 12,
    },
    retryButtonText: {
      color: colors.onPrimary,
      fontWeight: '700',
    },
    refreshIndicator: {
      alignItems: 'center',
    },
  });
}
