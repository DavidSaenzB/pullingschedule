export interface StudentRow {
  id: number;
  firstName: string;
  lastName: string;
  secondLastName: string;
  fullName: string;
  sourceTeacher: string;
  destinationTeacher: string;
  day: "Day 1" | "Day 2" | "—";
  dayColor: "yellow" | "blue" | "white";
  isWhiteRow: boolean;
  period: number;
  extension: string;
  testingDay: "Monday" | "Tuesday";
  absent: string;
  reschedule: string;
}

export interface TeacherSummary {
  name: string;
  extension: string;
  studentCount: number;
  hasDay1: boolean;
  hasDay2: boolean;
  hasWhiteRows: boolean;
  periods: number[];
  testingDays: ("Monday" | "Tuesday")[];
}
