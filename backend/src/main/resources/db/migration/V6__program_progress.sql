-- Manual position of a program, set by "Rest Day Done" and "Skip". The newer of this row and the newest workout of the program decides its current day.
ALTER TABLE program_day ADD CONSTRAINT uq_program_day_program_id UNIQUE (program_id, id);

CREATE TABLE program_progress (
    program_id BIGINT PRIMARY KEY,
    manual_day_id BIGINT NOT NULL,
    manual_set_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_program_progress_program FOREIGN KEY (program_id) REFERENCES program(id) ON DELETE CASCADE,
    CONSTRAINT fk_program_progress_day FOREIGN KEY (program_id, manual_day_id) REFERENCES program_day(program_id, id) ON DELETE CASCADE
);
