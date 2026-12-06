import { apiRequest } from './client';

export interface Food {
  id: number;
  name: string;
  calories_kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export async function getFoods(): Promise<Food[]> {
  return apiRequest<Food[]>('/foods');
}

export async function searchFoods(search: string): Promise<Food[]> {
  return apiRequest<Food[]>(
    `/foods/search?search=${encodeURIComponent(search)}`,
  );
}
