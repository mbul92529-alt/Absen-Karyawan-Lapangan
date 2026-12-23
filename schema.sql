CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  employee_code TEXT UNIQUE,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS attendance (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id),
  project TEXT NOT NULL,
  notes TEXT,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('HADIR','TERLAMBAT')),
  photo_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(employee_id,date)
);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
-- Contoh data awal: ganti dengan daftar karyawan sebenarnya.
INSERT OR IGNORE INTO employees(id,name,employee_code) VALUES
('emp-001','Contoh Karyawan 1','H-001'),
('emp-002','Contoh Karyawan 2','H-002');