import { useCourseStore } from "../store/CourseStore";
import '../index.css';

function CourseDrop() {
  const droppedCourses = useCourseStore(state => state.droppedCourses);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-green-600">รายวิชาที่ถอนแล้ว</h2>
        <span className="text-gray-500">{droppedCourses.length} วิชา</span>
      </div>

      {/* Empty state */}
      {droppedCourses.length === 0 ? (
        <div className="p-6 text-center bg-green-50 rounded-lg">
          <p className="text-gray-600">ยังไม่มีรายวิชาที่ถอน</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {droppedCourses.map((c) => (
            <div key={c.code} className="bg-white shadow rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              {/* Left */}
              <div className="flex flex-col sm:flex-row sm:gap-6">
                <div className="font-semibold text-green-600">{c.code}</div>
                <div className="text-gray-700">{c.nameTH}</div>
              </div>

              {/* Right */}
              <div className="flex gap-4 text-sm text-gray-500">
                <div>เกรด: <span className="font-medium text-green-600">{c.grade}</span></div>
                <div className="bg-red-100 text-red-600 px-2 py-1 rounded-full">ถอนแล้ว</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CourseDrop;

export function GPA() {
  const gpa = useCourseStore(state => state.gpa());
  return (
    <div className="bg-green-50 rounded-lg p-4 text-center">
      <h3 className="text-gray-500 mb-1">GPA รวม</h3>
      <span className="text-2xl font-semibold text-green-600">{gpa.toFixed(2)}</span>
    </div>
  );
}
