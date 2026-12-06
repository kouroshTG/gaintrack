import { apiRequest } from './client';

export interface MacroNutrient {
  target_g: number;
  consumed_g: number;
  remaining_g: number;
}

export interface DashboardNutrition {
  bmr_kcal: number;
  tdee_kcal: number;
  calorie_surplus_kcal: number;
  calorie_target_kcal: number;
  calories_consumed_kcal: number;
  calories_remaining_kcal: number;
  protein: MacroNutrient;
  carbs: MacroNutrient;
  fat: MacroNutrient;
}

export interface LatestWeight {
  id: number;
  weight_kg: number;
  recorded_at: string;
  created_at: string;
}

export interface WeightProgress {
  first_weight_kg: number;
  latest_weight_kg: number;
  weight_change_kg: number;
  total_records: number;
  period_start: string;
  period_end: string;
}

export interface DashboardWeight {
  latest_weight: LatestWeight | null;
  progress: WeightProgress | null;
  nutrition_weight_kg: number | null;
  nutrition_weight_source: string | null;
}

export interface DashboardResponse {
  date: string;
  nutrition: DashboardNutrition;
  food_summary: {
    total_logs: number;
  };
  weight: DashboardWeight;
}

export async function getDashboard(): Promise<DashboardResponse> {
  return apiRequest<DashboardResponse>('/dashboard');
}
