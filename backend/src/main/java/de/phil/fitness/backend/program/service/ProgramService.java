package de.phil.fitness.backend.program.service;

import de.phil.fitness.backend.program.dto.ActiveProgramResponse;
import de.phil.fitness.backend.program.dto.CreateProgramRequest;
import de.phil.fitness.backend.program.dto.CurrentDayResponse;
import de.phil.fitness.backend.program.dto.ProgramDayResponse;
import de.phil.fitness.backend.program.dto.ProgramDetailResponse;
import de.phil.fitness.backend.program.dto.ProgramResponse;
import de.phil.fitness.backend.program.dto.UpdateProgramDayRequest;
import de.phil.fitness.backend.program.dto.UpdateProgramRequest;
import de.phil.fitness.backend.program.exception.ActiveProgramNotFoundException;
import de.phil.fitness.backend.program.exception.PresetProgramNotFoundException;
import de.phil.fitness.backend.program.exception.ProgramDayNotFoundException;
import de.phil.fitness.backend.program.exception.ProgramLimitReachedException;
import de.phil.fitness.backend.program.exception.UserProgramNotFoundException;
import de.phil.fitness.backend.program.exception.WorkoutInProgressException;
import de.phil.fitness.backend.program.mapper.ProgramMapper;
import de.phil.fitness.backend.program.model.Program;
import de.phil.fitness.backend.program.model.ProgramDay;
import de.phil.fitness.backend.program.repository.ProgramPosition;
import de.phil.fitness.backend.program.repository.ProgramRepository;
import de.phil.fitness.backend.routine.service.RoutineService;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Service;

import java.text.Collator;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class ProgramService {
    private final ProgramRepository programRepository;
    private final ProgramMapper programMapper;
    private final RoutineService routineService;

    public ProgramService(ProgramRepository programRepository, ProgramMapper programMapper, RoutineService routineService) {
        this.programRepository = programRepository;
        this.programMapper = programMapper;
        this.routineService = routineService;
    }

    /**
     * Lists all user-made programs.
     * @param userId Id of the requesting user.
     * @return List of user-owned programs.
     */
    @Transactional(readOnly = true)
    public List<ProgramResponse> findUserPrograms(Long userId) {
        return programRepository.getAllUserProgramsByUserId(userId)
                .stream()
                .map(programMapper::toProgramResponse)
                .toList();
    }

    /**
     * Retrieves single user-owned program including its days.
     * @param userId Id of the requesting user.
     * @param programId Id of the searched program.
     * @return Singular user-owned program with its days.
     * @throws UserProgramNotFoundException if no program with this id is owned by the user
     */
    @Transactional(readOnly = true)
    public ProgramDetailResponse findDetailedUserProgram(Long userId, Long programId) {
        Program program = programRepository.getUserProgramDetailedById(userId, programId)
                .orElseThrow(() -> new UserProgramNotFoundException("The user-program with id " + programId + " does not exist"));
        Set<Long> routineIds = program.getDays().stream()
                .map(ProgramDay::getRoutineId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        return programMapper.toProgramDetailResponse(program, routineService.findSummariesByRoutineId(routineIds));
    }

    /**
     * Retrieves the active program of a user including its days and its current day. The current day follows the day
     * of the newest workout of the program, unless the user set a day by hand after that workout started. Without
     * either it is the first day.
     * @param userId Id of the requesting user.
     * @return The active program with its days and current day, empty if the user has none.
     */
    @Transactional(readOnly = true)
    public Optional<ActiveProgramResponse> findActiveUserProgram(Long userId) {
        Optional<Program> program = programRepository.getActiveUserProgram(userId);
        if (program.isEmpty()) {
            return Optional.empty();
        }
        List<ProgramDay> days = program.get().getDays();
        Set<Long> routineIds = days.stream()
                .map(ProgramDay::getRoutineId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        ProgramPosition workout = programRepository.findNewestWorkoutPosition(userId, program.get().getId()).orElse(null);
        ProgramPosition manual = programRepository.findManualPosition(program.get().getId()).orElse(null);
        int n = days.size();
        int current = 0;
        if (manual != null && (workout == null || manual.getSetAt().isAfter(workout.getSetAt()))) {
            current = IntStream.range(0, n)
                    .filter(i -> days.get(i).getId().equals(manual.getDayId()))
                    .findFirst()
                    .orElseThrow();
        } else if (workout != null) {
            int trained = IntStream.range(0, n)
                    .filter(i -> days.get(i).getId().equals(workout.getDayId()))
                    .findFirst()
                    .orElseThrow();
            current = (trained + 1) % n;
        }
        Long nextTrainingDayId = null;
        if (days.get(current).getRoutineId() == null) {
            for (int step = 1; step < n && nextTrainingDayId == null; step++) {
                ProgramDay day = days.get((current + step) % n);
                if (day.getRoutineId() != null) {
                    nextTrainingDayId = day.getId();
                }
            }
        }
        CurrentDayResponse currentDay = new CurrentDayResponse(days.get(current).getId(), days.get((current + 1) % n).getId(), nextTrainingDayId);

        return Optional.of(new ActiveProgramResponse(
                programMapper.toProgramDetailResponse(program.get(), routineService.findSummariesByRoutineId(routineIds)),
                currentDay));
    }

    /**
     * Finds the day of the active program a workout started from a routine belongs to: the current day if it holds
     * this routine, or on a rest day the next training day if it holds this routine. Used by the "workout" slice.
     * @param userId Id of the requesting user.
     * @param routineId Id of the started routine.
     * @return Id of the matching day, null if the routine is not the one due in the active program.
     */
    @Transactional(readOnly = true)
    public Long findDueProgramDayIdOfRoutine(Long userId, Long routineId) {
        return findActiveUserProgram(userId)
                .flatMap(active -> {
                    Long dueDayId = active.currentDay().nextTrainingDayId() != null
                            ? active.currentDay().nextTrainingDayId()
                            : active.currentDay().dayId();
                    return active.program().days().stream()
                            .filter(day -> day.id().equals(dueDayId) && day.routine() != null && day.routine().id().equals(routineId))
                            .map(ProgramDayResponse::id)
                            .findFirst();
                })
                .orElse(null);
    }

    /**
     * Sets the day the active program continues at, used for "Rest Day Done" and for skipping a day without training.
     * @param userId Id of the requesting user.
     * @param dayId Id of a day of the active program.
     * @return The active program with its new current day.
     * @throws ActiveProgramNotFoundException if the user has no active program
     * @throws ProgramDayNotFoundException if the day does not belong to the active program
     * @throws WorkoutInProgressException if the user has a workout in progress, its start would be older than the
     *         manual position and lose against it
     */
    @Transactional
    public ActiveProgramResponse setCurrentDayOfActiveProgram(Long userId, Long dayId) {
        Program program = programRepository.getActiveUserProgram(userId)
                .orElseThrow(() -> new ActiveProgramNotFoundException("User " + userId + " has no active program"));
        if (program.getDays().stream().noneMatch(day -> day.getId().equals(dayId))) {
            throw new ProgramDayNotFoundException("The day with id " + dayId + " does not belong to program " + program.getId());
        }
        if (programRepository.isWorkoutInProgress(userId)) {
            throw new WorkoutInProgressException("User " + userId + " has a workout in progress");
        }
        programRepository.saveManualPosition(program.getId(), dayId, Instant.now());
        return findActiveUserProgram(userId).orElseThrow();
    }

    /**
     * Resolves the routine of a user-owned day, used by the "workout" slice to start a workout from a day.
     * @param userId Id of the requesting user.
     * @param dayId Id of the day.
     * @return Id of the day's routine, null if the day is a rest day.
     * @throws ProgramDayNotFoundException if no day with this id is owned by the user
     */
    @Transactional(readOnly = true)
    public Long findRoutineIdOfUserProgramDay(Long userId, Long dayId) {
        return programRepository.getUserProgramDayById(userId, dayId)
                .orElseThrow(() -> new ProgramDayNotFoundException("The program day with id " + dayId + " is not owned by user " + userId))
                .getRoutineId();
    }

    /**
     * Lists all preset-programs.
     * @return List of all preset-programs.
     */
    @Transactional(readOnly = true)
    public List<ProgramResponse> findPresetPrograms() {
        return programRepository.getAllPresetPrograms()
                .stream()
                .map(programMapper::toProgramResponse)
                .sorted(Comparator.comparing(ProgramResponse::name, Collator.getInstance(LocaleContextHolder.getLocale())))
                .toList();
    }

    /**
     * Retrieves single preset-program including its days.
     * @param programId Id of the searched program.
     * @return Singular preset-program with its days.
     * @throws PresetProgramNotFoundException if no preset-program with this id exists
     */
    @Transactional(readOnly = true)
    public ProgramDetailResponse findDetailedPresetProgram(Long programId) {
        Program program = programRepository.getPresetProgramDetailedById(programId)
                .orElseThrow(() -> new PresetProgramNotFoundException("The preset-program with id " + programId + " does not exist"));
        Set<Long> routineIds = program.getDays().stream()
                .map(ProgramDay::getRoutineId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        return programMapper.toProgramDetailResponse(program, routineService.findSummariesByRoutineId(routineIds));
    }

    /**
     * Creates a program owned by the requesting user. The first program of a user becomes active.
     * @param request The submitted program, the order of its days is taken from the list.
     * @param userId Id of the user the program is created for.
     * @return The created program with its days.
     * @throws ProgramLimitReachedException if the user already owns the maximum number of programs
     * @throws de.phil.fitness.backend.routine.exception.UserRoutineNotFoundException if a referenced routine is not
     *         owned by the user
     */
    @Transactional
    public ProgramDetailResponse createNewUserProgram(CreateProgramRequest request, Long userId) {
        long count = programRepository.countByUserId(userId);
        if(count>=5) {
            throw new ProgramLimitReachedException("The user " + userId + " already owns " + count + " programs");
        }

        Program program = programMapper.toProgramEntity(request, userId);
        program.setActive(count == 0);

        Set<Long> routineIds = program.getDays().stream()
                .map(ProgramDay::getRoutineId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        routineService.idOwnershipCheck(userId, routineIds);

        return programMapper.toProgramDetailResponse(programRepository.save(program), routineService.findSummariesByRoutineId(routineIds));
    }

    /**
     * Updates a user-owned program including its days. Days sent with their id keep it, days without an id are added,
     * and days missing from the request are removed.
     * @param userId Id of the requesting user.
     * @param programId Id of the program to update.
     * @param request The complete new state of the program, the order of its days is taken from the list.
     * @return The updated program with its days.
     * @throws UserProgramNotFoundException if no program with this id is owned by the user
     * @throws ProgramDayNotFoundException if a day id does not belong to this program
     * @throws de.phil.fitness.backend.routine.exception.UserRoutineNotFoundException if a referenced routine is not
     *         owned by the user
     */
    @Transactional
    public ProgramDetailResponse updateUserProgram(Long userId, Long programId, UpdateProgramRequest request) {
        Program program = programRepository.getUserProgramDetailedById(userId, programId)
                .orElseThrow(() -> new UserProgramNotFoundException("The user-program with id " + programId + " does not exist"));

        Set<Long> dayIds = program.getDays().stream()
                .map(ProgramDay::getId)
                .collect(Collectors.toSet());
        request.days().stream()
                .map(UpdateProgramDayRequest::id)
                .filter(id -> id != null && !dayIds.contains(id))
                .findFirst()
                .ifPresent(id -> {
                    throw new ProgramDayNotFoundException("The day with id " + id + " does not belong to program " + programId);
                });

        Set<Long> routineIds = request.days().stream()
                .map(UpdateProgramDayRequest::routineId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        routineService.idOwnershipCheck(userId, routineIds);

        programMapper.applyUpdateOfUserProgram(program, request);
        return programMapper.toProgramDetailResponse(programRepository.saveAndFlush(program), routineService.findSummariesByRoutineId(routineIds));
    }

    /**
     * Makes a user-owned program the active one and deactivates the previously active program.
     * @param userId Id of the requesting user.
     * @param programId Id of the program to activate.
     * @return The now active program with its days.
     * @throws UserProgramNotFoundException if no program with this id is owned by the user
     */
    @Transactional
    public ProgramDetailResponse activateUserProgram(Long userId, Long programId) {
        if (!programRepository.existsByIdAndUserId(programId, userId)) {
            throw new UserProgramNotFoundException("The user-program with id " + programId + " does not exist");
        }
        programRepository.deactivateUserPrograms(userId);
        programRepository.activateUserProgram(userId, programId);
        return findDetailedUserProgram(userId, programId);
    }

    /**
     * Deletes a user-owned program including its days. Workouts keep existing without the reference to their day.
     * Deleting the active program leaves the user without an active program.
     * @param userId Id of the requesting user.
     * @param programId Id of the program to delete.
     * @throws UserProgramNotFoundException if no program with this id is owned by the user
     */
    @Transactional
    public void deleteUserProgram(Long userId, Long programId) {
        Program program = programRepository.getUserProgramDetailedById(userId, programId)
                .orElseThrow(() -> new UserProgramNotFoundException("The user-program with id " + programId + " does not exist"));
        programRepository.delete(program);
    }
}
