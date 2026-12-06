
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
  createWeightLog,
  getWeightLogs,
  getWeightProgress,
  type WeightLog,
  type WeightProgress,
} from '../../../api/weight';
import { getColors } from '../../../theme/colors';
import { useLanguage } from '../../../contexts/LanguageContext';

const GOAL_WEIGHT_KG = 75;

function normalizeWeightInput(value: string): string {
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

export default function WeightScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t, isRTL, textAlign, language } = useLanguage();

  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [progress, setProgress] = useState<WeightProgress | null>(null);
  const [weightInput, setWeightInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = getColors(isDark);

  const styles = createStyles(colors);

  const loadWeightData = useCallback(async () => {
    try {
      const logsResult = await getWeightLogs();

      setWeightLogs(logsResult);
      setError(null);

      try {
        const progressResult = await getWeightProgress();
        setProgress(progressResult);
      } catch {
        setProgress(null);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : t('weightLoadError'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useFocusEffect(
  useCallback(() => {
    void loadWeightData();
  }, [loadWeightData]),
);

  const handleSaveWeight = async () => {
    const normalizedInput = normalizeWeightInput(weightInput.trim());
    const parsedWeight = Number(normalizedInput);

    if (
      !normalizedInput ||
      !Number.isFinite(parsedWeight) ||
      parsedWeight <= 0 ||
      parsedWeight > 500
    ) {
      Alert.alert(t('weightAddError'), t('invalidWeight'));
      return;
    }

    setIsSaving(true);

    try {
      await createWeightLog({
        weight_kg: parsedWeight,
      });

      setWeightInput('');
      await loadWeightData();

      Alert.alert(t('weightAdded'));
    } catch (err: unknown) {
      Alert.alert(
        t('weightAddError'),
        err instanceof Error ? err.message : t('weightAddError'),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatWeight = (value: number): string => {
    return new Intl.NumberFormat(
      language === 'fa' ? 'fa-IR' : 'en-US',
      {
        maximumFractionDigits: 1,
      },
    ).format(value);
  };

  const formatDate = (value: string): string => {
    const date = new Date(value);

    return new Intl.DateTimeFormat(
      language === 'fa' ? 'fa-IR' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      },
    ).format(date);
  };

  const latestWeight = weightLogs[0] ?? null;
  const firstWeight =
    progress?.first_weight_kg ?? latestWeight?.weight_kg ?? null;
  const currentWeight = latestWeight?.weight_kg ?? null;

  const remainingWeight =
    currentWeight === null
      ? GOAL_WEIGHT_KG
      : Math.max(0, GOAL_WEIGHT_KG - currentWeight);

  let progressPercentage = 0;

  if (firstWeight !== null && currentWeight !== null) {
    const totalDistance = GOAL_WEIGHT_KG - firstWeight;

    if (totalDistance <= 0) {
      progressPercentage = currentWeight >= GOAL_WEIGHT_KG ? 100 : 0;
    } else {
      progressPercentage = Math.min(
        100,
        Math.max(
          0,
          ((currentWeight - firstWeight) / totalDistance) * 100,
        ),
      );
    }
  }

  const weightChange = progress?.weight_change_kg ?? 0;
  const chartLogs = [...weightLogs].slice(0, 7).reverse();

  const chartValues = chartLogs.map((log) => log.weight_kg);
  const minChartWeight = Math.min(...chartValues);
  const maxChartWeight = Math.max(...chartValues);
  const chartRange = maxChartWeight - minChartWeight;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.header,
            { flexDirection: isRTL ? 'row-reverse' : 'row' },
          ]}
        >
          <View style={styles.headerIcon}>
            <Ionicons name="scale-outline" size={26} color={colors.primary} />
          </View>

          <View style={styles.headerText}>
            <Text style={[styles.title, { color: colors.text, textAlign }]}>
              {t('weightTitle')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted, textAlign }]}>
              {t('weightSubtitle')}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.muted }]}>
              {t('loadingWeight')}
            </Text>
          </View>
        ) : (
          <>
            {error && (
              <View
                style={[
                  styles.errorCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  {error}
                </Text>

                <Pressable
                  onPress={() => {
                    setIsLoading(true);
                    void loadWeightData();
                  }}
                  style={styles.retryButton}
                >
                  <Text style={[styles.retryText, { color: colors.primary }]}>
                    {t('retry')}
                  </Text>
                </Pressable>
              </View>
            )}

            <View
              style={[
                styles.currentCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.cardHeading,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <Text style={[styles.cardLabel, { color: colors.muted }]}>
                  {t('currentWeight')}
                </Text>
                <Ionicons
                  name="fitness-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              {currentWeight !== null ? (
                <View
                  style={[
                    styles.weightValueRow,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                >
                  <Text style={[styles.currentValue, { color: colors.text }]}>
                    {formatWeight(currentWeight)}
                  </Text>
                  <Text style={[styles.unit, { color: colors.muted }]}>
                    {t('kilograms')}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.emptyWeight, { color: colors.muted }]}>
                  {t('weightUnavailable')}
                </Text>
              )}

              <View
                style={[
                  styles.goalRow,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <Text style={[styles.goalLabel, { color: colors.muted }]}>
                  {t('goalWeight')}
                </Text>
                <Text style={[styles.goalValue, { color: colors.text }]}>
                  {formatWeight(GOAL_WEIGHT_KG)} {t('kilograms')}
                </Text>
              </View>

              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: colors.input },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progressPercentage}%`,
                      backgroundColor: colors.primary,
                      alignSelf: isRTL ? 'flex-end' : 'flex-start',
                    },
                  ]}
                />
              </View>

              <View
                style={[
                  styles.progressFooter,
                  { flexDirection: isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <Text style={[styles.progressLabel, { color: colors.muted }]}>
                  {t('weightProgress')}
                </Text>
                <Text
                  style={[styles.progressPercent, { color: colors.primary }]}
                >
                  {formatWeight(progressPercentage)}%
                </Text>
              </View>

              {currentWeight !== null && remainingWeight > 0 && (
                <Text style={[styles.remainingText, { color: colors.muted }]}>
                  {t('remainingGoal').replace(
                    '{value}',
                    formatWeight(remainingWeight),
                  )}
                </Text>
              )}

              {currentWeight !== null && remainingWeight === 0 && (
                <Text
                  style={[styles.remainingText, { color: colors.success }]}
                >
                  {t('goalWeight')}
                </Text>
              )}
            </View>

            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, textAlign },
                ]}
              >
                {t('enterWeight')}
              </Text>

              <TextInput
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder={t('weightPlaceholder')}
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                style={[
                  styles.weightInput,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                    color: colors.text,
                    textAlign,
                  },
                ]}
              />

              <Pressable
                onPress={handleSaveWeight}
                disabled={isSaving}
                style={({ pressed }) => [
                  styles.saveButton,
                  {
                    backgroundColor: colors.primary,
                    opacity: isSaving ? 0.65 : pressed ? 0.85 : 1,
                  },
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <View
                    style={[
                      styles.saveButtonContent,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                    ]}
                  >
                    <Ionicons
                      name="add-circle-outline"
                      size={20}
                      color={colors.onPrimary}
                    />
                    <Text style={styles.saveButtonText}>
                      {t('saveWeight')}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>

            {weightLogs.length > 0 && (
              <>
                <View
                  style={[
                    styles.statsCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      flexDirection: isRTL ? 'row-reverse' : 'row',
                    },
                  ]}
                >
                  <View style={styles.statCell}>
                    <Text style={[styles.statLabel, { color: colors.muted }]}>
                      {t('totalChange')}
                    </Text>
                    <Text
                      style={[
                        styles.statValue,
                        {
                          color:
                            weightChange > 0
                              ? colors.success
                              : weightChange < 0
                                ? colors.danger
                                : colors.text,
                        },
                      ]}
                    >
                      {weightChange > 0 ? '+' : ''}
                      {formatWeight(weightChange)} {t('kilograms')}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statDivider,
                      { backgroundColor: colors.border },
                    ]}
                  />

                  <View style={styles.statCell}>
                    <Text style={[styles.statLabel, { color: colors.muted }]}>
                      {t('totalRecords')}
                    </Text>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {formatWeight(
                        progress?.total_records ?? weightLogs.length,
                      )}
                    </Text>
                  </View>
                </View>

                {chartLogs.length > 1 && (
                  <View
                    style={[
                      styles.chartCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.sectionTitle,
                        { color: colors.text, textAlign },
                      ]}
                    >
                      {t('weightJourney')}
                    </Text>

                    <View
                      style={[
                        styles.chart,
                        { flexDirection: isRTL ? 'row-reverse' : 'row' },
                      ]}
                    >
                      {chartLogs.map((log) => {
                        const barHeight =
                          chartRange === 0
                            ? 55
                            : 30 +
                              ((log.weight_kg - minChartWeight) / chartRange) *
                                70;

                        return (
                          <View key={log.id} style={styles.chartColumn}>
                            <Text
                              style={[
                                styles.chartValue,
                                { color: colors.muted },
                              ]}
                            >
                              {formatWeight(log.weight_kg)}
                            </Text>
                            <View
                              style={[
                                styles.chartBarTrack,
                                { backgroundColor: colors.input },
                              ]}
                            >
                              <View
                                style={[
                                  styles.chartBar,
                                  {
                                    height: `${barHeight}%`,
                                    backgroundColor: colors.primary,
                                  },
                                ]}
                              />
                            </View>
                            <Text
                              style={[
                                styles.chartDate,
                                { color: colors.muted },
                              ]}
                            >
                              {new Date(log.recorded_at).toLocaleDateString(
                                language === 'fa' ? 'fa-IR' : 'en-US',
                                { month: 'short', day: 'numeric' },
                              )}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}
              </>
            )}

            <View
              style={[
                styles.historyCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text, textAlign },
                ]}
              >
                {t('weightHistory')}
              </Text>

              {weightLogs.length === 0 ? (
                <Text
                  style={[
                    styles.emptyHistory,
                    { color: colors.muted, textAlign },
                  ]}
                >
                  {t('noWeightHistory')}
                </Text>
              ) : (
                weightLogs.map((log, index) => (
                  <View key={log.id}>
                    <View
                      style={[
                        styles.historyRow,
                        { flexDirection: isRTL ? 'row-reverse' : 'row' },
                      ]}
                    >
                      <View
                        style={[
                          styles.historyIcon,
                          { backgroundColor: colors.primarySoft },
                        ]}
                      >
                        <Ionicons
                          name="scale-outline"
                          size={18}
                          color={colors.primary}
                        />
                      </View>

                      <View style={styles.historyInfo}>
                        <Text
                          style={[
                            styles.historyWeight,
                            { color: colors.text, textAlign },
                          ]}
                        >
                          {formatWeight(log.weight_kg)} {t('kilograms')}
                        </Text>
                        <Text
                          style={[
                            styles.historyDate,
                            { color: colors.muted, textAlign },
                          ]}
                        >
                          {formatDate(log.recorded_at)}
                        </Text>
                      </View>

                      {index === 0 && (
                        <View
                          style={[
                            styles.latestBadge,
                            { backgroundColor: colors.primarySoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.latestBadgeText,
                              { color: colors.primary },
                            ]}
                          >
                            {t('latestWeight')}
                          </Text>
                        </View>
                      )}
                    </View>

                    {index < weightLogs.length - 1 && (
                      <View
                        style={[
                          styles.historyDivider,
                          { backgroundColor: colors.border },
                        ]}
                      />
                    )}
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: {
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
}) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    content: {
      padding: 20,
      paddingBottom: 40,
      gap: 16,
    },
    header: {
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
      fontSize: 24,
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    subtitle: {
      fontSize: 13,
    },
    loadingContainer: {
      paddingVertical: 60,
      alignItems: 'center',
      gap: 12,
    },
    loadingText: {
      fontSize: 14,
    },
    errorCard: {
      borderWidth: 1,
      borderRadius: 16,
      padding: 16,
      gap: 10,
    },
    errorText: {
      fontSize: 13,
      textAlign: 'center',
    },
    retryButton: {
      alignSelf: 'center',
      padding: 6,
    },
    retryText: {
      fontSize: 14,
      fontWeight: '700',
    },
    currentCard: {
      borderWidth: 1,
      borderRadius: 20,
      padding: 18,
      gap: 14,
    },
    cardHeading: {
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    cardLabel: {
      fontSize: 14,
      fontWeight: '600',
    },
    weightValueRow: {
      alignItems: 'baseline',
      gap: 8,
    },
    currentValue: {
      fontSize: 40,
      fontWeight: '800',
      letterSpacing: -0.8,
      fontVariant: ['tabular-nums'],
    },
    unit: {
      fontSize: 14,
    },
    emptyWeight: {
      fontSize: 15,
      paddingVertical: 8,
    },
    goalRow: {
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalLabel: {
      fontSize: 13,
    },
    goalValue: {
      fontSize: 14,
      fontWeight: '700',
    },
    progressTrack: {
      height: 10,
      borderRadius: 10,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 10,
    },
    progressFooter: {
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      fontSize: 12,
    },
    progressPercent: {
      fontSize: 13,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    remainingText: {
      fontSize: 12,
      textAlign: 'center',
    },
    formCard: {
      borderWidth: 1,
      borderRadius: 20,
      padding: 18,
      gap: 14,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: '700',
    },
    weightInput: {
      height: 52,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      fontSize: 17,
    },
    saveButton: {
      minHeight: 50,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveButtonContent: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    saveButtonText: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    statsCard: {
      borderWidth: 1,
      borderRadius: 20,
      paddingVertical: 16,
      paddingHorizontal: 6,
      alignItems: 'stretch',
    },
    statCell: {
      flex: 1,
      minWidth: 0,
      paddingHorizontal: 10,
      gap: 8,
    },
    statDivider: {
      width: 1,
      marginVertical: 2,
    },
    statLabel: {
      fontSize: 12,
    },
    statValue: {
      fontSize: 18,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    chartCard: {
      borderWidth: 1,
      borderRadius: 20,
      padding: 18,
      gap: 18,
    },
    chart: {
      height: 160,
      alignItems: 'flex-end',
      gap: 8,
    },
    chartColumn: {
      flex: 1,
      height: '100%',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 6,
    },
    chartValue: {
      fontSize: 10,
      fontWeight: '600',
    },
    chartBarTrack: {
      width: '65%',
      flex: 1,
      maxHeight: 105,
      borderRadius: 8,
      justifyContent: 'flex-end',
      overflow: 'hidden',
    },
    chartBar: {
      width: '100%',
      borderRadius: 8,
    },
    chartDate: {
      fontSize: 9,
    },
    historyCard: {
      borderWidth: 1,
      borderRadius: 20,
      padding: 18,
      gap: 14,
    },
    emptyHistory: {
      fontSize: 13,
      paddingVertical: 14,
    },
    historyRow: {
      alignItems: 'center',
      gap: 12,
      paddingVertical: 6,
    },
    historyIcon: {
      width: 38,
      height: 38,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    historyInfo: {
      flex: 1,
      gap: 4,
    },
    historyWeight: {
      fontSize: 14,
      fontWeight: '700',
    },
    historyDate: {
      fontSize: 11,
    },
    latestBadge: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 8,
    },
    latestBadgeText: {
      fontSize: 10,
      fontWeight: '700',
    },
    historyDivider: {
      height: 1,
      marginVertical: 8,
    },
  });
}
