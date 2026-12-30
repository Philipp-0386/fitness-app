package de.phil.fitness.backend.analytics.repository;

import de.phil.fitness.backend.workout.model.Workout;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface AnalyticsRepository extends Repository<Workout, Long> {

    /**
     * Returns the id and start time of the user's completed workouts started within the given range.
     * @param userId Id of the requesting user.
     * @param from Inclusive lower bound.
     * @param to Exclusive upper bound.
     * @return One row per workout, oldest first.
     */
    @Query("""
        SELECT w.id AS workoutId, w.startedAt AS startedAt FROM Workout w
        WHERE w.userId = :userId
            AND w.status = de.phil.fitness.backend.workout.model.WorkoutStatus.COMPLETED
            AND w.startedAt >= :from
            AND w.startedAt < :to
        ORDER BY w.startedAt
    """)
    List<CalendarEntry> findCompletedByStartTimes(@Param("userId") Long userId, @Param("from") Instant from, @Param("to") Instant to);
}
