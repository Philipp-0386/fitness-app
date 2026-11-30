/** Mirrors the backend UserResponse record. */
export type User = {
  username: string;
  email: string | null;
  createdAt: string;
};

export type DeleteUserPayload = {
  password: string;
};

export type UpdateUserPayload = {
  username: string;
  email: string | null;
  currentPassword: string;
};

export type UpdatePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

/** Mirrors the backend UserSettingsResponse record. */
export type UserSettings = {
  weightUnit: 'KG' | 'LB';
  distanceUnit: 'KM' | 'MI';
  timeZone: string;
  language: 'EN' | 'DE';
};

export type UpdateUserSettingsPayload = {
  weightUnit: 'KG' | 'LB';
  distanceUnit: 'KM' | 'MI';
  timeZone: string;
  language: 'EN' | 'DE';
};
