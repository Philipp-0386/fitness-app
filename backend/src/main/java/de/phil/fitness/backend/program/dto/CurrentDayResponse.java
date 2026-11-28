package de.phil.fitness.backend.program.dto;

//ids of days of the program; nextTrainingDayId is only set when the current day is a rest day
public record CurrentDayResponse(
        Long dayId,
        Long followingDayId,
        Long nextTrainingDayId
) {}
