/** Mirrors the backend RoutineSummary record. */
export type ProgramDayRoutine = {
  id: number;
  name: string;
  /** In routine order, soft deleted exercises included. */
  exerciseNames: string[];
};

/** Mirrors the backend ProgramDayResponse record. routine is null for a rest day. */
export type ProgramDay = {
  id: number;
  orderIndex: number;
  routine: ProgramDayRoutine | null;
};

/** Mirrors the backend ProgramResponse record. */
export type Program = {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  dayCount: number;
  createdAt: string;
  updatedAt: string;
};

/** Mirrors the backend ProgramDetailResponse record. */
export type ProgramDetail = {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  days: ProgramDay[];
};

/** Mirrors the backend CurrentDayResponse record: ids of days in ProgramDetail.days. */
export type CurrentDay = {
  dayId: number;
  followingDayId: number;
  /** Only set when the current day is a rest day. */
  nextTrainingDayId: number | null;
};

/** Mirrors the backend ActiveProgramResponse record. */
export type ActiveProgram = ProgramDetail & {
  currentDay: CurrentDay;
};

/** Mirrors the backend ProgramDayRequest record. routineId is null for a rest day. */
export type ProgramDayPayload = {
  routineId: number | null;
};

/** Mirrors the backend CreateProgramRequest record. The order of the list sets orderIndex. */
export type CreateProgramPayload = {
  name: string;
  description?: string | null;
  days: ProgramDayPayload[];
};

/** Mirrors the backend UpdateProgramDayRequest record. id is null for a new day. */
export type UpdateProgramDayPayload = ProgramDayPayload & {
  id: number | null;
};

/** Mirrors the backend UpdateProgramRequest record. Describes the complete new state, days missing here are removed. */
export type UpdateProgramPayload = {
  name: string;
  description?: string | null;
  days: UpdateProgramDayPayload[];
};
