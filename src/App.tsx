import { useEffect, useState } from "react";
import CourseForm from "./components/CourseForm";
import CourseList from "./components/CourseList";
import CourseDrop from "./components/CourseDrop";
import { useCourseStore } from "./store/CourseStore";
import Footer from "./components/Footer";
import './index.css';

function App() {
  const courses = useCourseStore(state => state.courses);
  const gpaFn = useCourseStore(state => state.gpa);
  const [gpa, setGpa] = useState(0);

  useEffect(() => {
    setGpa(gpaFn());
  }, [courses, gpaFn]);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-6xl mx-auto p-4 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-green-600">ระบบจัดการถอนรายวิชา</h1>
          <p className="text-gray-600">
            จัดการรายวิชาที่ลงทะเบียนเรียน ตรวจสอบผลการเรียน และคำนวณ GPA อย่างเป็นระบบ
          </p>
        </div>

        {/* Course Form */}
        <section id="add-course">
          <CourseForm />
        </section>

        {/* Lists + GPA */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Course List */}
          <section id="course-list" className="lg:col-span-2">
            <CourseList />
          </section>

          {/* Dropped Courses + GPA */}
          <div className="space-y-6">
            <section id="dropped-courses">
              <CourseDrop />
            </section>
            <div className="bg-white rounded-lg shadow p-4 text-center">
              <h3 className="text-lg font-semibold text-green-600">ผลการเรียนรวม</h3>
              <div className="text-2xl font-bold mt-2">{gpa.toFixed(2)}</div>
              <div className="text-gray-500">Grade Point Average</div>
              <div className="mt-2 text-gray-500">
                จำนวนรายวิชา: {courses.length} วิชา
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
