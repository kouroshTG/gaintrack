
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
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

import { getFoods, searchFoods, type Food } from '../../../api/foods';
import {
  createFoodLog,
  getFoodLogs,
  type FoodLog,
  type MealType,
} from '../../../api/foodLogs';
import { getColors } from '../../../theme/colors';
import { useLanguage } from '../../../contexts/LanguageContext';

const MEAL_TYPES: MealType[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
];

function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function FoodScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t, isRTL, textAlign, language } = useLanguage();

  const [foods, setFoods] = useState<Food[]>([]);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [search, setSearch] = useState('');
  const [quantity, setQuantity] = useState('100');
  const [mealType, setMealType] = useState<MealType>('breakfast');

  const [isLoadingFoods, setIsLoadingFoods] = useState(true);
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors = getColors(isDark);

  const styles = createStyles(colors, isRTL);

  useEffect(() => {
    let isActive = true;

    const timer = setTimeout(() => {
      const request = search.trim()
        ? searchFoods(search.trim())
        : getFoods();

      request
        .then((result) => {
          if (isActive) {
            setFoods(result);
            setError(null);
          }
        })
        .catch((err: unknown) => {
          if (isActive) {
            setError(
              err instanceof Error ? err.message : t('foodLoadError'),
            );
          }
        })
        .finally(() => {
          if (isActive) {
            setIsLoadingFoods(false);
          }
        });
    }, search.trim() ? 300 : 0);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [search, t]);

  useEffect(() => {
    let isActive = true;

    getFoodLogs(getTodayDate())
      .then((result) => {
        if (isActive) {
          setFoodLogs(result);
        }
      })
      .catch((err: unknown) => {
        if (isActive) {
          setError(
            err instanceof Error ? err.message : t('foodLoadError'),
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingLogs(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [t]);

  const numericQuantity = Number(quantity);
  const validQuantity =
    Number.isFinite(numericQuantity) && numericQuantity > 0;

  const multiplier = validQuantity ? numericQuantity / 100 : 0;

  const preview = selectedFood
    ? {
        calories: selectedFood.calories_kcal * multiplier,
        protein: selectedFood.protein_g * multiplier,
        carbs: selectedFood.carbs_g * multiplier,
        fat: selectedFood.fat_g * multiplier,
      }
    : null;

  function getMealLabel(type: MealType): string {
    const labels: Record<MealType, string> = {
      breakfast: t('breakfast'),
      lunch: t('lunch'),
      dinner: t('dinner'),
      snack: t('snack'),
    };

    return labels[type];
  }

  async function handleAddFood() {
    if (!selectedFood) {
      Alert.alert(
        t('selectFood'),
        t('selectFood'),
      );
      return;
    }

    if (!validQuantity) {
      Alert.alert(
        t('quantity'),
        language === 'fa'
          ? 'مقدار مصرف باید بیشتر از صفر باشد.'
          : 'Quantity must be greater than zero.',
      );
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await createFoodLog({
        food_id: selectedFood.id,
        quantity_g: numericQuantity,
        meal_type: mealType,
      });

      const updatedLogs = await getFoodLogs(getTodayDate());
      setFoodLogs(updatedLogs);

      setSelectedFood(null);
      setSearch('');
      setQuantity('100');

      Alert.alert(t('foodAdded'));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : t('foodAddError');

      setError(message);
      Alert.alert(t('foodAddError'), message);
    } finally {
      setIsSaving(false);
    }
  }

  const totalCalories = foodLogs.reduce(
    (total, log) => total + log.calories_kcal,
    0,
  );

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="restaurant" size={25} color={colors.onPrimary} />
          </View>

          <View style={styles.headerText}>
            <Text style={[styles.title, { textAlign }]}>
              {t('foodTitle')}
            </Text>
            <Text style={[styles.subtitle, { textAlign }]}>
              {t('foodSubtitle')}
            </Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Ionicons name="flame-outline" size={23} color="#8B5CF6" />
          </View>

          <View style={styles.summaryContent}>
            <Text style={[styles.summaryLabel, { textAlign }]}>
              {t('consumedCalories')}
            </Text>
            <View style={[styles.summaryValueRow, isRTL && styles.rowRTL]}>
              <Text style={styles.summaryValue}>
                {Math.round(totalCalories).toLocaleString(
                  language === 'fa' ? 'fa-IR' : 'en-US',
                )}
              </Text>
              <Text style={styles.summaryUnit}>kcal</Text>
            </View>
          </View>

          <View style={styles.mealCount}>
            <Text style={styles.mealCountValue}>{foodLogs.length}</Text>
            <Text style={styles.mealCountLabel}>
              {language === 'fa' ? 'وعده' : 'Meals'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign }]}>
            {t('searchFood')}
          </Text>

          <View style={[styles.searchBox, isRTL && styles.rowRTL]}>
            <Ionicons
              name="search-outline"
              size={20}
              color={colors.muted}
            />
            <TextInput
              value={search}
              onChangeText={(value) => {
                setSearch(value);
                setIsLoadingFoods(true);
                setSelectedFood(null);
              }}
              placeholder={t('searchFood')}
              placeholderTextColor={colors.muted}
              style={[
                styles.searchInput,
                { textAlign, writingDirection: isRTL ? 'rtl' : 'ltr' },
              ]}
              autoCapitalize="none"
            />
            {search.length > 0 && (
              <Pressable
                onPress={() => {
                  setSearch('');
                  setIsLoadingFoods(true);
                  setSelectedFood(null);
                }}
                hitSlop={8}
              >
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={colors.muted}
                />
              </Pressable>
            )}
          </View>

          {isLoadingFoods ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.mutedText}>{t('loadingFoods')}</Text>
            </View>
          ) : foods.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="search-outline"
                size={27}
                color={colors.muted}
              />
              <Text style={styles.mutedText}>
                {language === 'fa'
                  ? 'غذایی پیدا نشد.'
                  : 'No foods found.'}
              </Text>
            </View>
          ) : (
            <View style={styles.foodList}>
              {foods.map((food) => {
                const isSelected = selectedFood?.id === food.id;

                return (
                  <Pressable
                    key={food.id}
                    onPress={() => setSelectedFood(food)}
                    style={[
                      styles.foodItem,
                      isSelected && styles.foodItemSelected,
                      isRTL && styles.rowRTL,
                    ]}
                  >
                    <View style={styles.foodIcon}>
                      <Ionicons
                        name="fast-food-outline"
                        size={21}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.foodInfo}>
                      <Text style={[styles.foodName, { textAlign }]}>
                        {food.name}
                      </Text>
                      <Text style={[styles.foodMeta, { textAlign }]}>
                        {Math.round(food.calories_kcal)} kcal / 100g
                      </Text>
                    </View>

                    <Ionicons
                      name={
                        isSelected
                          ? 'checkmark-circle'
                          : 'ellipse-outline'
                      }
                      size={22}
                      color={
                        isSelected ? colors.primary : colors.muted
                      }
                    />
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {selectedFood && (
          <>
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { textAlign }]}>
                {t('quantity')}
              </Text>

              <View style={[styles.quantityRow, isRTL && styles.rowRTL]}>
                <TextInput
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  style={styles.quantityInput}
                />
                <Text style={styles.quantityUnit}>{t('grams')}</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { textAlign }]}>
                {t('mealType')}
              </Text>

              <View style={[styles.mealTypes, isRTL && styles.rowRTL]}>
                {MEAL_TYPES.map((type) => {
                  const active = mealType === type;

                  return (
                    <Pressable
                      key={type}
                      onPress={() => setMealType(type)}
                      style={[
                        styles.mealTypeButton,
                        active && styles.mealTypeButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.mealTypeText,
                          active && styles.mealTypeTextActive,
                        ]}
                      >
                        {getMealLabel(type)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {preview && (
              <View style={styles.previewCard}>
                <Text style={[styles.sectionTitle, { textAlign }]}>
                  {t('nutritionPreview')}
                </Text>

                <View style={styles.previewGrid}>
                  <PreviewItem
                    label={t('calories')}
                    value={preview.calories}
                    unit="kcal"
                    color="#F59E0B"
                    styles={styles}
                  />
                  <PreviewItem
                    label={t('protein')}
                    value={preview.protein}
                    unit="g"
                    color="#8B5CF6"
                    styles={styles}
                  />
                  <PreviewItem
                    label={t('carbs')}
                    value={preview.carbs}
                    unit="g"
                    color="#0EA5E9"
                    styles={styles}
                  />
                  <PreviewItem
                    label={t('fat')}
                    value={preview.fat}
                    unit="g"
                    color="#EC4899"
                    styles={styles}
                  />
                </View>
              </View>
            )}

            <Pressable
              onPress={handleAddFood}
              disabled={isSaving || !validQuantity}
              style={[
                styles.addButton,
                (isSaving || !validQuantity) && styles.disabledButton,
              ]}
            >
              {isSaving ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <>
                  <Ionicons
                    name="add-circle-outline"
                    size={21}
                    color={colors.onPrimary}
                  />
                  <Text style={styles.addButtonText}>
                    {t('addFood')}
                  </Text>
                </>
              )}
            </Pressable>
          </>
        )}

        {error && (
          <View style={styles.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={19}
              color={colors.danger}
            />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={[styles.logsHeader, isRTL && styles.rowRTL]}>
            <Text style={[styles.sectionTitle, { textAlign }]}>
              {t('todayMeals')}
            </Text>
            {isLoadingLogs && (
              <ActivityIndicator size="small" color={colors.primary} />
            )}
          </View>

          {isLoadingLogs ? null : foodLogs.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons
                name="receipt-outline"
                size={28}
                color={colors.muted}
              />
              <Text style={styles.mutedText}>{t('noMeals')}</Text>
            </View>
          ) : (
            <View style={styles.logsList}>
              {foodLogs.map((log) => (
                <View
                  key={log.id}
                  style={[styles.logItem, isRTL && styles.rowRTL]}
                >
                  <View style={styles.logIcon}>
                    <Ionicons
                      name="restaurant-outline"
                      size={20}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.logInfo}>
                    <Text style={[styles.logName, { textAlign }]}>
                      {log.food_name}
                    </Text>
                    <Text style={[styles.logMeta, { textAlign }]}>
                      {getMealLabel(log.meal_type)} · {log.quantity_g}g
                    </Text>
                  </View>

                  <Text style={styles.logCalories}>
                    {Math.round(log.calories_kcal)} kcal
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PreviewItem({
  label,
  value,
  unit,
  color,
  styles,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.previewItem}>
      <View style={[styles.previewDot, { backgroundColor: color }]} />
      <Text style={styles.previewLabel}>{label}</Text>
      <Text style={styles.previewValue}>
        {value.toFixed(1)} {unit}
      </Text>
    </View>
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
    },
    container: {
      padding: 20,
      paddingBottom: 40,
      gap: 22,
    },
    header: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 13,
    },
    headerIcon: {
      width: 49,
      height: 49,
      borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerText: {
      flex: 1,
    },
    title: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    subtitle: {
      color: colors.muted,
      fontSize: 13,
      marginTop: 4,
    },
    summaryCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 17,
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 13,
    },
    summaryIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    summaryContent: {
      flex: 1,
    },
    summaryLabel: {
      color: colors.muted,
      fontSize: 12,
    },
    summaryValueRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 5,
      marginTop: 3,
    },
    rowRTL: {
      flexDirection: 'row-reverse',
    },
    summaryValue: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '800',
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    summaryUnit: {
      color: colors.muted,
      fontSize: 12,
    },
    mealCount: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primarySoft,
      borderRadius: 13,
      minWidth: 55,
      paddingVertical: 8,
      paddingHorizontal: 10,
    },
    mealCountValue: {
      color: colors.primary,
      fontWeight: '800',
      fontSize: 18,
    },
    mealCountLabel: {
      color: colors.muted,
      fontSize: 10,
    },
    section: {
      gap: 12,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '700',
    },
    searchBox: {
      minHeight: 50,
      borderRadius: 14,
      backgroundColor: colors.input,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      paddingVertical: 11,
      outlineStyle: 'none',
    } as object,
    loadingBox: {
      padding: 22,
      alignItems: 'center',
      gap: 9,
    },
    emptyBox: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 22,
      alignItems: 'center',
      gap: 9,
    },
    mutedText: {
      color: colors.muted,
      fontSize: 13,
      textAlign: 'center',
    },
    foodList: {
      gap: 8,
    },
    foodItem: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 12,
    },
    foodItemSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    foodIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    foodInfo: {
      flex: 1,
    },
    foodName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
    },
    foodMeta: {
      color: colors.muted,
      fontSize: 11,
      marginTop: 4,
    },
    quantityRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: 15,
    },
    quantityInput: {
      flex: 1,
      color: colors.text,
      fontSize: 19,
      fontWeight: '700',
      paddingVertical: 13,
      textAlign: isRTL ? 'right' : 'left',
      fontVariant: ['tabular-nums'],
    },
    quantityUnit: {
      color: colors.muted,
      fontSize: 13,
    },
    mealTypes: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    mealTypeButton: {
      flexGrow: 1,
      minWidth: '22%',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 11,
      paddingHorizontal: 8,
    },
    mealTypeButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    mealTypeText: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
    },
    mealTypeTextActive: {
      color: colors.onPrimary,
    },
    previewCard: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      padding: 15,
      gap: 14,
    },
    previewGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    previewItem: {
      width: '47%',
      flexGrow: 1,
      backgroundColor: colors.input,
      borderRadius: 12,
      padding: 12,
      gap: 6,
    },
    previewDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    previewLabel: {
      color: colors.muted,
      fontSize: 12,
    },
    previewValue: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '800',
    },
    addButton: {
      minHeight: 52,
      borderRadius: 15,
      backgroundColor: colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
    },
    disabledButton: {
      opacity: 0.5,
    },
    addButtonText: {
      color: colors.onPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    errorBox: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.surface,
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
    logsHeader: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    logsList: {
      gap: 9,
    },
    logItem: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 11,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      padding: 12,
    },
    logIcon: {
      width: 39,
      height: 39,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logInfo: {
      flex: 1,
    },
    logName: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '700',
    },
    logMeta: {
      color: colors.muted,
      fontSize: 11,
      marginTop: 4,
    },
    logCalories: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '800',
    },
  });
}
