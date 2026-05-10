import rawData from './scheduleData.json';
import type { StudentRow, TeacherSummary } from '../types/schedule';

interface RawData {
  meta: {
    totalRows: number;
    mondayRows: number;
    tuesdayRows: number;
    uniqueDestinationTeachers: number;
    uniqueSourceTeachers: number;
    destinationTeachers: string[];
    sourceTeachers: string[];
    days: string[];
    periods: number[];
    generatedAt: string;
  };
  students: StudentRow[];
}

const data = rawData as RawData;

export const students: StudentRow[] = data.students;
export const meta = data.meta;

// Unique students (by full name)
export function getUniqueStudents(): Set<string> {
  return new Set(data.students.map((s) => `${s.firstName}|${s.lastName}|${s.secondLastName}`));
}

export function getTeacherSummaries(): TeacherSummary[] {
  const teachers = new Map<string, TeacherSummary>();
  data.students.forEach((s) => {
    const key = `${s.destinationTeacher}|${s.testingDay}`;
    if (!teachers.has(key)) {
      teachers.set(key, {
        name: s.destinationTeacher,
        extension: s.extension,
        studentCount: 0,
        hasDay1: false,
        hasDay2: false,
        hasWhiteRows: false,
        periods: [],
        testingDays: [],
      });
    }
    const t = teachers.get(key)!;
    t.studentCount++;
    if (s.day === 'Day 1') t.hasDay1 = true;
    if (s.day === 'Day 2') t.hasDay2 = true;
    if (s.day === '—') t.hasWhiteRows = true;
    if (!t.periods.includes(s.period)) t.periods.push(s.period);
    if (!t.testingDays.includes(s.testingDay)) t.testingDays.push(s.testingDay);
  });
  return Array.from(teachers.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function getStudentsByTeacher(name: string): StudentRow[] {
  return data.students.filter((s) => s.destinationTeacher === name);
}

export function getStudentsByPeriod(period: number): StudentRow[] {
  return data.students.filter((s) => s.period === period);
}

export function searchStudents(query: string): StudentRow[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return data.students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(q) ||
      s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q)
  );
}

export function getWhiteRows(): StudentRow[] {
  return data.students.filter((s) => s.day === '—');
}

// Conflict: same student assigned to 2+ destinations on the same day
export interface Conflict {
  studentName: string;
  entries: { destinationTeacher: string; period: number; day: string; testingDay: string }[];
}

export function getConflicts(): Conflict[] {
  const byStudent = new Map<string, StudentRow[]>();
  data.students.forEach((s) => {
    const key = `${s.firstName}|${s.lastName}|${s.secondLastName}`;
    if (!byStudent.has(key)) byStudent.set(key, []);
    byStudent.get(key)!.push(s);
  });

  const conflicts: Conflict[] = [];
  byStudent.forEach((rows) => {
    if (rows.length < 2) return;
    // Check for same day (Day 1 or Day 2) across different destinations
    const day1Destinations = rows.filter((r) => r.day === 'Day 1');
    const day2Destinations = rows.filter((r) => r.day === 'Day 2');

    if (day1Destinations.length > 1) {
      conflicts.push({
        studentName: day1Destinations[0].fullName,
        entries: day1Destinations.map((r) => ({ destinationTeacher: r.destinationTeacher, period: r.period, day: r.day, testingDay: r.testingDay })),
      });
    }
    if (day2Destinations.length > 1) {
      conflicts.push({
        studentName: day2Destinations[0].fullName,
        entries: day2Destinations.map((r) => ({ destinationTeacher: r.destinationTeacher, period: r.period, day: r.day, testingDay: r.testingDay })),
      });
    }
  });
  return conflicts;
}

export function getStats() {
  const total = data.students.length;
  const uniqueCount = getUniqueStudents().size;
  const monday = data.students.filter((s) => s.testingDay === 'Monday').length;
  const tuesday = data.students.filter((s) => s.testingDay === 'Tuesday').length;
  const day1Count = data.students.filter((s) => s.day === 'Day 1').length;
  const day2Count = data.students.filter((s) => s.day === 'Day 2').length;
  const whiteCount = data.students.filter((s) => s.day === '—').length;
  const uniqueWhiteCount = new Set(
    data.students.filter((s) => s.day === '—').map((s) => `${s.firstName}|${s.lastName}|${s.secondLastName}`)
  ).size;
  const periodCounts: Record<number, { monday: number; tuesday: number }> = {};
  data.meta.periods.forEach((p) => {
    periodCounts[p] = {
      monday: data.students.filter((s) => s.period === p && s.testingDay === 'Monday').length,
      tuesday: data.students.filter((s) => s.period === p && s.testingDay === 'Tuesday').length,
    };
  });
  return { total, uniqueCount, monday, tuesday, day1Count, day2Count, whiteCount, uniqueWhiteCount, periodCounts };
}
