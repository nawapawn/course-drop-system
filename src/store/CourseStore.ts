// src/store/CourseStore.ts
import { create } from "zustand";

export interface Course {
  code: string; // รหัสวิชา
  nameTH: string; // ชื่อวิชาไทย
  nameEN: string; // ชื่อวิชาภาษาอังกฤษ
  credit: number; // หน่วยกิต
  teacher: string; // อาจารย์ผู้สอน
  grade: string; // เกรด A, B+, ...
}

interface CourseState {
  courses: Course[]; // รายวิชาที่ลงทะเบียน
  droppedCourses: Course[]; // รายวิชาที่ถอน
  addCourse: (course: Course) => void;
  dropCourse: (code: string) => void;
  gpa: () => number; // คำนวณ GPA
}

const gradePointMap: Record<string, number> = {
  A: 4.0,
  "B+": 3.5,
  B: 3.0,
  "C+": 2.5,
  C: 2.0,
  "D+": 1.5,
  D: 1.0,
  F: 0,
};

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: [],
  droppedCourses: [],

  addCourse: (course) =>
    set((state) => ({ courses: [...state.courses, course] })),

  dropCourse: (code) =>
    set((state) => {
      const courseToDrop = state.courses.find((c) => c.code === code);
      if (!courseToDrop) return state;

      const droppedWithW = { ...courseToDrop, grade: "W" };
      return {
        courses: state.courses.filter((c) => c.code !== code),
        droppedCourses: [...state.droppedCourses, droppedWithW],
      };
    }),

gpa: () => {
  const courses = get().courses;
  if (courses.length === 0) return 0;

  let totalPoints = 0;
  let totalCredits = 0;
  courses.forEach((c) => {
    const point = gradePointMap[c.grade] ?? 0;
    totalPoints += point * c.credit;
    totalCredits += c.credit;
  });

  return totalCredits === 0 ? 0 : totalPoints / totalCredits;
},
}));
