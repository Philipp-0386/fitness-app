export type ActivityEntry = {
  date: string;
  /** The last started workout if the day has several. */
  workoutId: number;
};

export type WorkoutActivity = {
  from: string;
  today: string;
  days: ActivityEntry[];
};
