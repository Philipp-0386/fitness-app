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

export type WorkoutCalendar = {
  /** YYYY-MM */
  month: string;
  today: string;
  days: ActivityEntry[];
};
