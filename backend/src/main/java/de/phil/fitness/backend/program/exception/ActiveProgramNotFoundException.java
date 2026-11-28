package de.phil.fitness.backend.program.exception;

import de.phil.fitness.backend.common.ApiException;
import org.springframework.http.HttpStatus;

/**
 * Thrown, when the active program is changed, but the user has no active program.
 */
public class ActiveProgramNotFoundException extends ApiException {
    public ActiveProgramNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, "ACTIVE_PROGRAM_NOT_FOUND", "There is no active program", message);
    }
}
