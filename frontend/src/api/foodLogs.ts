import { apiRequest } from './client';

export type MealType =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack';

export interface FoodLog {
  id: number;
  food_id: number | null;
  food_name: string;
  quantity_g: number;
  calories_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  meal_type: MealType;
  consumed_at: string;
}

export interface FoodLogCreate {
  food_id: number;
  quantity_g: number;
  meal_type: MealType;
  consumed_at?: string;
}

export async function createFoodLog(
  data: FoodLogCreate,
): Promise<FoodLog> {
  return apiRequest<FoodLog>('/food-logs', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getFoodLogs(
  targetDate?: string,
): Promise<FoodLog[]> {
  const query = targetDate
    ? `?target_date=${encodeURIComponent(targetDate)}`
    : '';

  return apiRequest<FoodLog[]>(`/food-logs${query}`);
}
