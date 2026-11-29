package de.phil.fitness.backend.program.exception;

import de.phil.fitness.backend.common.ApiException;
import org.springframework.http.HttpStatus;

/**
 * Thrown, when the current day of the active program is set while a workout is in progress.
 */
public class WorkoutInProgressException extends ApiException {
    public WorkoutInProgressException(String message) {
        super(HttpStatus.CONFLICT, "WORKOUT_IN_PROGRESS", "The current day cannot be changed while a workout is in progress", message);
    }
}
