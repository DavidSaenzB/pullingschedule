declare module './scheduleData.json' {
  const value: {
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
    students: import('../types/schedule').StudentRow[];
  };
  export default value;
}
