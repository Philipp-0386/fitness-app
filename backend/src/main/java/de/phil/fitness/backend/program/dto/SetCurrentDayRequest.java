package de.phil.fitness.backend.program.dto;

import jakarta.validation.constraints.NotNull;

public record SetCurrentDayRequest(
        @NotNull Long dayId
) {}
