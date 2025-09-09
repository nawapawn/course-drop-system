// src/components/CourseList.tsx
import { useCourseStore } from "../store/CourseStore";

interface Course {
  code: string;
  nameTH?: string;
  nameEN?: string;
  credit?: number;
  teacher?: string;
  grade?: string;
}

type CourseStore = {
  courses: Course[];
  dropCourse?: (code: string) => void;
  removeCourse?: (code: string) => void;
};

export default function CourseList() {
  const courses = useCourseStore((state: CourseStore) => state.courses);
  const dropCourse = useCourseStore(
    (state: CourseStore) => state.dropCourse ?? state.removeCourse ?? (() => {})
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center">
        <h2 className="text-xl font-semibold text-green-600">
          รายวิชาที่ลงทะเบียน
        </h2>
        <span className="text-gray-600 mt-1 md:mt-0">
          ทั้งหมด {courses.length} วิชา
        </span>
      </div>

      {/* Empty state */}
      {courses.length === 0 ? (
        <div className="text-center text-gray-500 py-6 border border-dashed rounded-md">
          <p>ยังไม่มีรายวิชาในระบบ</p>
          <p>กรุณาเพิ่มรายวิชาใหม่</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {courses.map((c) => (
            <div
              key={c.code}
              className="p-4 bg-white rounded-xl shadow hover:shadow-lg transition"
            >
              {/* Top row: code + grade */}
              <div className="flex justify-between items-center mb-3">
                <div className="flex flex-col">
                  <span className="text-gray-500 text-sm">รหัสวิชา</span>
                  <span className="font-medium text-gray-800">
                    {c.code ?? "-"}
                  </span>
                </div>
                <span className="text-sm font-medium text-green-600">
                  เกรด {c.grade ?? "-"}
                </span>
              </div>

              {/* Course details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3 text-sm text-gray-700">
                <div>
                  <span className="text-gray-500">ชื่อวิชา (ไทย)</span>
                  <div className="font-medium">{c.nameTH ?? "-"}</div>
                </div>
                <div>
                  <span className="text-gray-500">ชื่อวิชา (อังกฤษ)</span>
                  <div className="font-medium">{c.nameEN ?? "-"}</div>
                </div>
                <div>
                  <span className="text-gray-500">หน่วยกิต</span>
                  <div className="font-medium">{c.credit ?? "-"}</div>
                </div>
                <div>
                  <span className="text-gray-500">อาจารย์ผู้สอน</span>
                  <div className="font-medium">{c.teacher ?? "-"}</div>
                </div>
              </div>

              {/* Button */}
              <button
                type="button"
                onClick={() => dropCourse(c.code)}
                className="w-full py-2 mt-2 bg-red-500 text-white font-medium rounded-md hover:bg-red-600 transition"
              >
                ถอนรายวิชานี้
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
