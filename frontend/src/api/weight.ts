
import { apiRequest } from './client';

export interface WeightLog {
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

export interface WeightLogCreate {
  weight_kg: number;
  recorded_at?: string;
}

export async function createWeightLog(
  data: WeightLogCreate,
): Promise<WeightLog> {
  return apiRequest<WeightLog>('/weight-logs', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getWeightLogs(
  limit = 20,
  skip = 0,
): Promise<WeightLog[]> {
  return apiRequest<WeightLog[]>(
    `/weight-logs?limit=${limit}&skip=${skip}`,
  );
}

export async function getWeightProgress(): Promise<WeightProgress> {
  return apiRequest<WeightProgress>('/weight-logs/progress');
}
