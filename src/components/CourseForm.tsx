// src/components/CourseForm.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCourseStore, type Course } from "../store/CourseStore";

// Schema สำหรับ validation
const courseSchema = z.object({
  code: z.string().min(1, "กรุณากรอกรหัสวิชา"),
  nameTH: z.string().min(1, "กรุณากรอกชื่อวิชาไทย"),
  nameEN: z.string().optional(),
  credit: z.number().min(1, "กรุณาเลือกหน่วยกิต"),
  teacher: z.string().min(1, "กรุณากรอกชื่ออาจารย์"),
  grade: z.enum(["A", "B+", "B", "C+", "C", "D+", "D", "F"]),
});

type CourseFormData = z.infer<typeof courseSchema>;

export default function CourseForm() {
  const addCourse = useCourseStore((state) => state.addCourse);

  const { register, handleSubmit, reset } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      code: "",
      nameTH: "",
      nameEN: "",
      credit: 0,
      teacher: "",
      grade: "A",
    },
  });

  const onSubmit = (data: CourseFormData) => {
    addCourse(data as Course);
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-xl shadow-md"
    >
      {/* รหัสวิชา */}
      <div className="flex flex-col">
        <label className="text-green-600 font-medium mb-1">รหัสวิชา *</label>
        <input
          {...register("code")}
          placeholder="เช่น CS101, MATH201"
          className="h-11 px-3 border-2 border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
        />
      </div>

      {/* ชื่อวิชาไทย */}
      <div className="flex flex-col">
        <label className="text-green-600 font-medium mb-1">
          ชื่อวิชา (ไทย) *
        </label>
        <input
          {...register("nameTH")}
          placeholder="เช่น การเขียนโปรแกรมคอมพิวเตอร์"
          className="h-11 px-3 border-2 border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
        />
      </div>

      {/* ชื่อวิชาอังกฤษ */}
      <div className="flex flex-col">
        <label className="text-green-600 font-medium mb-1">
          ชื่อวิชา (อังกฤษ)
        </label>
        <input
          {...register("nameEN")}
          placeholder="เช่น Computer Programming"
          className="h-11 px-3 border-2 border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
        />
      </div>

      {/* หน่วยกิต */}
      <div className="flex flex-col">
        <label className="text-green-600 font-medium mb-1">หน่วยกิต *</label>
        <select
          {...register("credit", { valueAsNumber: true })}
          className="h-11 px-3 border-2 border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
        >
          <option value={0}>เลือกจำนวนหน่วยกิต</option>
          {[1, 2, 3, 4, 5].map((c) => (
            <option key={c} value={c}>
              {c} หน่วยกิต
            </option>
          ))}
        </select>
      </div>

      {/* อาจารย์ผู้สอน */}
      <div className="flex flex-col">
        <label className="text-green-600 font-medium mb-1">
          อาจารย์ผู้สอน *
        </label>
        <input
          {...register("teacher")}
          placeholder="เช่น ผศ.ดร.สมชาย ใจดี"
          className="h-11 px-3 border-2 border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
        />
      </div>

      {/* เกรด */}
      <div className="flex flex-col">
        <label className="text-green-600 font-medium mb-1">เกรดที่ได้รับ</label>
        <select
          {...register("grade")}
          className="h-11 px-3 border-2 border-gray-300 rounded-md focus:border-green-500 focus:ring-2 focus:ring-green-100 transition"
        >
          {["A", "B+", "B", "C+", "C", "D+", "D", "F"].map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Submit button ครอบทั้งแถว */}
      <button
        type="submit"
        className="md:col-span-2 bg-green-600 text-white font-semibold py-3 rounded-md hover:bg-green-700 transition"
      >
        เพิ่มรายวิชา
      </button>
    </form>
  );
}
