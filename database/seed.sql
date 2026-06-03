-- Sample data (you can edit/delete these entries)
-- Recommendation uses exam_key so JEE / NEET / GATE / CAT have separate cutoff lists.

-- Exams (for prediction dropdown / admin)
INSERT INTO exams (name, year, shift) VALUES
  ('JEE Main', 2025, 1),
  ('JEE Main', 2025, 2),
  ('NEET', 2025, 1),
  ('NEET', 2025, 2),
  ('GATE', 2025, 1),
  ('GATE', 2025, 2),
  ('CAT', 2025, 1),
  ('CAT', 2025, 2);

-- Colleges: cutoff_rank = closing rank (you are eligible if predicted_rank <= cutoff_rank in our app logic)
-- We still query WHERE cutoff_rank >= predicted_rank (same as before).

-- JEE Main (AIR-style ranks; illustrative)
INSERT INTO colleges (exam_key, gate_branch, name, branch, cutoff_rank, city) VALUES
  ('JEE_MAIN', NULL, 'Indian Institute of Technology Bombay', 'B.Tech Computer Science', 800, 'Mumbai'),
  ('JEE_MAIN', NULL, 'Indian Institute of Technology Delhi', 'B.Tech Computer Science', 1200, 'Delhi'),
  ('JEE_MAIN', NULL, 'Indian Institute of Technology Madras', 'B.Tech Mechanical', 3500, 'Chennai'),
  ('JEE_MAIN', NULL, 'National Institute of Technology Trichy', 'B.Tech Electronics', 6500, 'Tiruchirappalli'),
  ('JEE_MAIN', NULL, 'National Institute of Technology Karnataka', 'B.Tech Computer Science', 9000, 'Surathkal'),
  ('JEE_MAIN', NULL, 'Delhi Technological University', 'B.Tech Computer Science', 18000, 'Delhi');

-- NEET (medical; illustrative closing ranks)
INSERT INTO colleges (exam_key, gate_branch, name, branch, cutoff_rank, city) VALUES
  ('NEET', NULL, 'All India Institute of Medical Sciences Delhi', 'MBBS', 800, 'Delhi'),
  ('NEET', NULL, 'JIPMER Puducherry', 'MBBS', 2500, 'Puducherry'),
  ('NEET', NULL, 'Maulana Azad Medical College', 'MBBS', 6000, 'Delhi'),
  ('NEET', NULL, 'Kasturba Medical College', 'MBBS', 12000, 'Manipal'),
  ('NEET', NULL, 'Government Medical College', 'MBBS', 35000, 'Chandigarh');

-- GATE M.Tech (per paper branch; gate_branch must match prediction branch text when filtering)
INSERT INTO colleges (exam_key, gate_branch, name, branch, cutoff_rank, city) VALUES
  ('GATE', 'Computer Science & Engineering (CSE)', 'Indian Institute of Technology Bombay', 'M.Tech Computer Science', 600, 'Mumbai'),
  ('GATE', 'Computer Science & Engineering (CSE)', 'Indian Institute of Science Bangalore', 'M.Tech CSA', 400, 'Bengaluru'),
  ('GATE', 'Computer Science & Engineering (CSE)', 'Indian Institute of Technology Madras', 'M.Tech CSE', 900, 'Chennai'),
  ('GATE', 'Mechanical Engineering', 'Indian Institute of Technology Kanpur', 'M.Tech Mechanical', 1400, 'Kanpur'),
  ('GATE', 'Mechanical Engineering', 'National Institute of Technology Trichy', 'M.Tech Mechanical', 2800, 'Tiruchirappalli'),
  ('GATE', 'Electrical Engineering', 'Indian Institute of Technology Kharagpur', 'M.Tech Electrical', 1100, 'Kharagpur'),
  ('GATE', 'Electrical Engineering', 'National Institute of Technology Warangal', 'M.Tech Power Systems', 3200, 'Warangal'),
  ('GATE', 'Civil Engineering', 'Indian Institute of Technology Roorkee', 'M.Tech Civil', 1600, 'Roorkee'),
  ('GATE', NULL, 'National Institute of Technology Calicut', 'M.Tech (General)', 4500, 'Calicut');

-- CAT / MBA (illustrative composite ranks)
INSERT INTO colleges (exam_key, gate_branch, name, branch, cutoff_rank, city) VALUES
  ('CAT', NULL, 'Indian Institute of Management Ahmedabad', 'MBA', 200, 'Ahmedabad'),
  ('CAT', NULL, 'Indian Institute of Management Bangalore', 'MBA', 350, 'Bengaluru'),
  ('CAT', NULL, 'Indian Institute of Management Calcutta', 'MBA', 500, 'Kolkata'),
  ('CAT', NULL, 'Faculty of Management Studies Delhi', 'MBA', 1200, 'Delhi'),
  ('CAT', NULL, 'Indian Institute of Management Indore', 'MBA', 1800, 'Indore'),
  ('CAT', NULL, 'Xavier School of Management', 'MBA', 2500, 'Jamshedpur');
