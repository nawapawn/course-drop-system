// src/store/CourseStore.ts
import { create } from "zustand";

export interface Course {
  id: string;
  code: string;
  nameTH: string;
  nameEN: string;
  credit: number;
  teacher: string;
  grade: string;
  originalGrade?: string;
  dropReason?: string;
  droppedAt?: string;
}

interface CourseState {
  courses: Course[];
  droppedCourses: Course[];
  addCourse: (course: Omit<Course, "id">) => boolean;
  updateCourseGrade: (id: string, grade: string) => void;
  dropCourse: (idOrCode: string, reason?: string) => void;
  restoreCourse: (id: string) => void;
  removeDroppedCourse: (id: string) => void;
  loadSampleCourses: () => number;
  gpa: () => number;
}

const STORAGE_KEY = "mju_course_drop_data_v1";

export const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  "B+": 3.5,
  B: 3.0,
  "C+": 2.5,
  C: 2.0,
  "D+": 1.5,
  D: 1.0,
  F: 0,
};

function loadInitial(): { courses: Course[]; droppedCourses: Course[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        courses: Array.isArray(parsed.courses) ? parsed.courses : [],
        droppedCourses: Array.isArray(parsed.droppedCourses)
          ? parsed.droppedCourses
          : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return { courses: [], droppedCourses: [] };
}

function persist(courses: Course[], droppedCourses: Course[]) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ courses, droppedCourses })
    );
  } catch {
    // ignore storage errors
  }
}

const initial = loadInitial();

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: initial.courses,
  droppedCourses: initial.droppedCourses,

  addCourse: (course) => {
    const normalizedCode = course.code.trim().toUpperCase();
    const exists = get().courses.some((c) => c.code === normalizedCode);
    if (exists) return false;

    const newCourse: Course = {
      ...course,
      code: normalizedCode,
      id: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    };
    const nextCourses = [newCourse, ...get().courses];
    persist(nextCourses, get().droppedCourses);
    set({ courses: nextCourses });
    return true;
  },

  updateCourseGrade: (id, grade) => {
    const nextCourses = get().courses.map((c) =>
      c.id === id ? { ...c, grade } : c
    );
    persist(nextCourses, get().droppedCourses);
    set({ courses: nextCourses });
  },

  dropCourse: (idOrCode, reason) => {
    const { courses, droppedCourses } = get();
    const target = courses.find(
      (c) => c.id === idOrCode || c.code === idOrCode
    );
    if (!target) return;

    const now = new Date();
    const timestamp =
      now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) +
      " น.";

    const droppedItem: Course = {
      ...target,
      originalGrade: target.grade,
      grade: "W",
      dropReason: reason,
      droppedAt: timestamp,
    };

    const nextCourses = courses.filter((c) => c.id !== target.id);
    const nextDropped = [droppedItem, ...droppedCourses];
    persist(nextCourses, nextDropped);
    set({ courses: nextCourses, droppedCourses: nextDropped });
  },

  restoreCourse: (id) => {
    const { courses, droppedCourses } = get();
    const target = droppedCourses.find((c) => c.id === id);
    if (!target) return;

    const restored: Course = {
      id: target.id,
      code: target.code,
      nameTH: target.nameTH,
      nameEN: target.nameEN,
      credit: target.credit,
      teacher: target.teacher,
      grade: target.originalGrade || "A",
    };

    const nextCourses = [restored, ...courses];
    const nextDropped = droppedCourses.filter((c) => c.id !== id);
    persist(nextCourses, nextDropped);
    set({ courses: nextCourses, droppedCourses: nextDropped });
  },

  removeDroppedCourse: (id) => {
    const nextDropped = get().droppedCourses.filter((c) => c.id !== id);
    persist(get().courses, nextDropped);
    set({ droppedCourses: nextDropped });
  },

  loadSampleCourses: () => {
    const samples: Omit<Course, "id">[] = [
      {
        code: "CS101",
        nameTH: "การเขียนโปรแกรมคอมพิวเตอร์",
        nameEN: "Computer Programming",
        credit: 3,
        teacher: "ผศ.ดร.สมชาย ใจดี",
        grade: "A",
      },
      {
        code: "MATH201",
        nameTH: "แคลคูลัสสำหรับวิทยาศาสตร์",
        nameEN: "Calculus for Science",
        credit: 3,
        teacher: "รศ.ดร.วิไลวรรณ รักษ์เรียน",
        grade: "B+",
      },
      {
        code: "AG105",
        nameTH: "เกษตรศาสตร์เบื้องต้น",
        nameEN: "Introduction to Agriculture",
        credit: 2,
        teacher: "อ.ดร.กิตติพงษ์ แม่โจ้",
        grade: "A",
      },
      {
        code: "ENG202",
        nameTH: "ภาษาอังกฤษเพื่อการสื่อสารวิชาการ",
        nameEN: "English for Academic Communication",
        credit: 3,
        teacher: "อ.สุภาพร ภาษาดี",
        grade: "C",
      },
    ];

    const { courses, droppedCourses } = get();
    const toAdd: Course[] = [];
    samples.forEach((s) => {
      const exists =
        courses.some((c) => c.code === s.code) ||
        droppedCourses.some((c) => c.code === s.code);
      if (!exists) {
        toAdd.push({
          ...s,
          id: "s_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        });
      }
    });

    if (toAdd.length > 0) {
      const nextCourses = [...courses, ...toAdd];
      persist(nextCourses, droppedCourses);
      set({ courses: nextCourses });
    }
    return toAdd.length;
  },

  gpa: () => {
    const courses = get().courses;
    if (courses.length === 0) return 0;

    let totalPoints = 0;
    let totalCredits = 0;
    courses.forEach((c) => {
      const point = GRADE_POINTS[c.grade] ?? 0;
      totalPoints += point * c.credit;
      totalCredits += c.credit;
    });

    return totalCredits === 0 ? 0 : totalPoints / totalCredits;
  },
}));
