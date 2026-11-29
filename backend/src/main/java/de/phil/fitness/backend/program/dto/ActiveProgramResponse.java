package de.phil.fitness.backend.program.dto;

import com.fasterxml.jackson.annotation.JsonUnwrapped;

//the active program as flat JSON: the fields of the program detail plus its current day
public record ActiveProgramResponse(
        @JsonUnwrapped ProgramDetailResponse program,
        CurrentDayResponse currentDay
) {}
