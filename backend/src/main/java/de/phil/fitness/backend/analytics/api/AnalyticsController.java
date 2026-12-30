package de.phil.fitness.backend.analytics.api;

import de.phil.fitness.backend.analytics.dto.WorkoutActivityResponse;
import de.phil.fitness.backend.analytics.dto.WorkoutCalendarResponse;
import de.phil.fitness.backend.analytics.service.AnalyticsService;
import de.phil.fitness.backend.auth.CurrentUser;
import de.phil.fitness.backend.common.ErrorResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.YearMonth;

/**
 * Controller for read-only evaluations of the authenticated user's training data.
 */
@RestController
@RequestMapping("/backend/analytics")
@Tag(name = "Analytics", description = "Read-only evaluations of the authenticated user's training data")
public class AnalyticsController {
    private final CurrentUser currentUser;
    private final AnalyticsService analyticsService;

    public AnalyticsController(CurrentUser currentUser, AnalyticsService analyticsService) {
        this.currentUser = currentUser;
        this.analyticsService = analyticsService;
    }

    @GetMapping("/activity")
    @Operation(summary = "Get the workout activity", description = "Returns the days of the current week and the three "
            + "weeks before it on which the caller completed a workout, in the caller's time zone. A workout counts for "
            + "the day it was started.")
    @ApiResponse(responseCode = "200", description = "The range and its active days")
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, or a refresh token",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<WorkoutActivityResponse> getWorkoutActivity() {
        return ResponseEntity.ok(analyticsService.findWorkoutActivity(currentUser.currentUserId()));
    }

    @GetMapping("/calendar")
    @Operation(summary = "Get the workout calendar of a month", description = "Returns the days of the given month on "
            + "which the caller completed a workout, in the caller's time zone. Without a month, the caller's current "
            + "month is returned. A workout counts for the day it was started.")
    @ApiResponse(responseCode = "200", description = "The month and its active days")
    @ApiResponse(responseCode = "400", description = "INVALID_PARAMETER: month is not in the format YYYY-MM",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: missing, invalid or expired access token, or a refresh token",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    public ResponseEntity<WorkoutCalendarResponse> getWorkoutActivityByMonth(@RequestParam(required = false) YearMonth month) {
        return ResponseEntity.ok(analyticsService.findWorkoutCalendar(currentUser.currentUserId(), month));
    }
}
