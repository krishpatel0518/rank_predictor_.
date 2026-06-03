-- Run this ONCE if you already have a `colleges` table WITHOUT exam_key / gate_branch.
-- (Skip if you created the DB from the latest schema.sql.)

ALTER TABLE colleges
  ADD COLUMN exam_key VARCHAR(32) NOT NULL DEFAULT 'JEE_MAIN' AFTER id,
  ADD COLUMN gate_branch VARCHAR(200) NULL AFTER exam_key;

-- Optional: remove old index if it exists (ignore error if missing)
-- DROP INDEX idx_colleges_cutoff_rank ON colleges;

CREATE INDEX idx_colleges_exam_cutoff ON colleges (exam_key, cutoff_rank);
