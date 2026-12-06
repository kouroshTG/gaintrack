import { ApiError, apiRequest } from './client';

export type Gender = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type FitnessGoal =
  | 'weight_gain'
  | 'muscle_gain'
  | 'maintenance';

export interface UserProfileInput {
  age: number;
  gender: Gender;
  height_cm: number;
  current_weight_kg: number;
  target_weight_kg: number;
  activity_level: ActivityLevel;
  goal: FitnessGoal;
}

export interface UserProfileResponse extends UserProfileInput {
  id: number;
  created_at: string;
  updated_at: string;
}

export interface SaveProfileResponse {
  message: string;
  profile: UserProfileResponse;
}

export async function getProfile(): Promise<UserProfileResponse | null> {
  try {
    return await apiRequest<UserProfileResponse>('/users/profile');
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function saveProfile(
  data: UserProfileInput,
): Promise<SaveProfileResponse> {
  return apiRequest<SaveProfileResponse>('/users/profile', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
