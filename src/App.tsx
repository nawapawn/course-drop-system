import { useState, type FormEvent } from "react";
import {
  useCourseStore,
  GRADE_POINTS,
  type Course,
} from "./store/CourseStore";

const MJU_LOGO_URL =
  "https://thumb.wikimedia.org/wikipedia/th/thumb/b/b7/MJU_LOGO.svg/960px-MJU_LOGO.svg.png?utm_source=th.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail";

type ToastItem = {
  id: number;
  message: string;
  type: "success" | "warning" | "error" | "info";
};

function getGradeBadgeStyle(grade: string) {
  if (grade === "A" || grade === "B+")
    return "bg-emerald-100 text-mju-dark border-emerald-200";
  if (grade === "B" || grade === "C+")
    return "bg-teal-50 text-teal-800 border-teal-200";
  if (grade === "C" || grade === "D+")
    return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-red-50 text-red-700 border-red-200";
}

export default function App() {
  const {
    courses,
    droppedCourses,
    addCourse,
    updateCourseGrade,
    dropCourse,
    restoreCourse,
    removeDroppedCourse,
    loadSampleCourses,
    gpa,
  } = useCourseStore();

  // Form states
  const [code, setCode] = useState("");
  const [nameTH, setNameTH] = useState("");
  const [nameEN, setNameEN] = useState("");
  const [credit, setCredit] = useState("");
  const [teacher, setTeacher] = useState("");
  const [grade, setGrade] = useState("A");

  // UI states
  const [activeTab, setActiveTab] = useState<"home" | "enrolled" | "dropped">(
    "home"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const [pendingDrop, setPendingDrop] = useState<Course | null>(null);
  const [dropReason, setDropReason] = useState(
    "ภาระงาน/ตารางเรียนแน่นเกินไป"
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = (
    message: string,
    type: ToastItem["type"] = "success"
  ) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const handleAddCourse = (e: FormEvent) => {
    e.preventDefault();
    const parsedCredit = parseInt(credit, 10);
    if (!code.trim() || !nameTH.trim() || isNaN(parsedCredit) || !teacher.trim()) {
      showToast("กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบถ้วน", "error");
      return;
    }

    const ok = addCourse({
      code: code.trim().toUpperCase(),
      nameTH: nameTH.trim(),
      nameEN: nameEN.trim(),
      credit: parsedCredit,
      teacher: teacher.trim(),
      grade,
    });

    if (!ok) {
      showToast(
        `รหัสวิชา ${code.trim().toUpperCase()} มีอยู่ในรายวิชาที่ลงทะเบียนแล้ว`,
        "warning"
      );
      return;
    }

    showToast(`เพิ่มรายวิชา ${code.trim().toUpperCase()} เรียบร้อยแล้ว`, "success");
    setCode("");
    setNameTH("");
    setNameEN("");
    setCredit("");
    setTeacher("");
    setGrade("A");
  };

  const handleConfirmDrop = () => {
    if (!pendingDrop) return;
    dropCourse(pendingDrop.id, dropReason);
    showToast(`ถอนรายวิชา ${pendingDrop.code} เรียบร้อยแล้ว`, "warning");
    setPendingDrop(null);
  };

  const handleLoadSamples = () => {
    const added = loadSampleCourses();
    if (added > 0) {
      showToast(`โหลดรายวิชาตัวอย่างเพิ่ม ${added} วิชาเรียบร้อย`, "success");
    } else {
      showToast("รายวิชาตัวอย่างทั้งหมดถูกเพิ่มในระบบแล้ว", "warning");
    }
  };

  const switchTab = (tab: "home" | "enrolled" | "dropped") => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (tab === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tab === "enrolled") {
      document
        .getElementById("section-enrolled")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (tab === "dropped") {
      document
        .getElementById("section-dropped")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const currentGpa = gpa();
  const totalCredits = courses.reduce((sum, c) => sum + c.credit, 0);

  const filteredCourses = courses.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.nameTH.toLowerCase().includes(q) ||
      (c.nameEN && c.nameEN.toLowerCase().includes(q)) ||
      c.teacher.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col antialiased selection:bg-mju-green selection:text-white">
      {/* ==================== HEADER / NAVBAR ==================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[76px] gap-4">
            {/* Brand Logo & Titles */}
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              <div className="flex-shrink-0 w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center overflow-hidden bg-white">
                <img
                  src={MJU_LOGO_URL}
                  alt="ตราสัญลักษณ์มหาวิทยาลัยแม่โจ้"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                <div className="leading-tight">
                  <h1 className="text-base sm:text-[18px] font-bold text-mju-dark tracking-tight truncate">
                    มหาวิทยาลัยแม่โจ้
                  </h1>
                  <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 tracking-wider uppercase truncate mt-0.5">
                    MAEJO UNIVERSITY
                  </p>
                </div>

                {/* Vertical Gold Divider */}
                <div className="hidden md:block h-9 w-[1.5px] bg-mju-gold/75 rounded-full" />

                {/* System Name */}
                <div className="hidden md:block leading-tight">
                  <p className="text-[17px] font-bold text-mju-dark">
                    ระบบจัดการถอนรายวิชา
                  </p>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    Course Drop System
                  </p>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav
              className="hidden lg:flex items-center gap-2"
              aria-label="เมนูหลัก"
            >
              <button
                onClick={() => switchTab("home")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "home"
                    ? "mju-nav-active text-white shadow-sm"
                    : "text-slate-800 hover:bg-mju-light hover:text-mju-green"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                หน้าหลัก
              </button>

              <button
                onClick={() => switchTab("enrolled")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "enrolled"
                    ? "mju-nav-active text-white shadow-sm"
                    : "text-slate-800 hover:bg-mju-light hover:text-mju-green"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                รายวิชาที่ลงทะเบียน
                {courses.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-mju-light text-mju-green">
                    {courses.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => switchTab("dropped")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "dropped"
                    ? "mju-nav-active text-white shadow-sm"
                    : "text-slate-800 hover:bg-mju-goldLight hover:text-mju-goldDark"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                  />
                </svg>
                รายวิชาที่ถอนแล้ว
                {droppedCourses.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800">
                    {droppedCourses.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setGuideOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <svg
                  className="w-4 h-4 text-slate-700"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.9}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                คู่มือการใช้งาน
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none"
              aria-label="เปิดเมนู"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-2 pb-4 space-y-1.5 shadow-lg">
            <button
              onClick={() => switchTab("home")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium bg-mju-light text-mju-green"
            >
              หน้าหลัก
            </button>
            <button
              onClick={() => switchTab("enrolled")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              รายวิชาที่ลงทะเบียน ({courses.length})
            </button>
            <button
              onClick={() => switchTab("dropped")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              รายวิชาที่ถอนแล้ว ({droppedCourses.length})
            </button>
            <button
              onClick={() => {
                setGuideOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              คู่มือการใช้งาน
            </button>
          </div>
        )}
      </header>

      {/* ==================== MAIN CONTAINER ==================== */}
      <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6 space-y-5">
        {/* ==================== HERO BANNER ==================== */}
        <section className="relative rounded-[20px] overflow-hidden shadow-card bg-mju-dark min-h-[192px] sm:min-h-[212px] flex items-center">
          {/* Right Side Photorealistic Maejo University Campus Photo */}
          <div className="absolute inset-0 flex justify-end overflow-hidden pointer-events-none">
            <img
              src="/maejo-campus.jpg"
              alt="มหาวิทยาลัยแม่โจ้ เชียงใหม่"
              className="w-full md:w-[68%] h-full object-cover object-center"
            />
          </div>

          {/* Left Curved Deep Green Overlay + Golden Ribbon Wave */}
          <div className="absolute inset-0 pointer-events-none">
            <svg
              viewBox="0 0 1200 240"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <defs>
                <linearGradient id="heroGreen" x1="0" y1="0" x2="1" y2="0.3">
                  <stop offset="0%" stopColor="#003B1E" />
                  <stop offset="60%" stopColor="#005B2E" />
                  <stop offset="100%" stopColor="#00723A" />
                </linearGradient>
                <linearGradient id="goldSwoosh" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#DCA61C" />
                  <stop offset="48%" stopColor="#F2C849" />
                  <stop offset="100%" stopColor="#E5B22C" />
                </linearGradient>
                <radialGradient id="titleGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
                  <stop offset="45%" stopColor="#A7F3D0" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Main Dark Green S-Curve Shape */}
              <path
                d="M0,0 L615,0 C545,88 505,175 370,240 L0,240 Z"
                fill="url(#heroGreen)"
              />
              {/* Mobile Readability Tint */}
              <rect
                className="md:hidden"
                x="0"
                y="0"
                width="1200"
                height="240"
                fill="rgba(0, 59, 30, 0.72)"
              />
              <circle cx="458" cy="76" r="24" fill="url(#titleGlow)" />
              {/* Bottom Golden Ribbon Wave */}
              <path
                d="M275,240 C435,204 575,206 725,235 C875,262 1040,218 1200,192 L1200,240 Z"
                fill="url(#goldSwoosh)"
              />
              <path
                d="M920,240 C1030,236 1120,226 1200,218 L1200,240 Z"
                fill="#FFFDF5"
                opacity="0.7"
              />
            </svg>
          </div>

          {/* Hero Text Content */}
          <div className="relative z-10 px-6 sm:px-10 py-7 max-w-xl">
            <div className="flex items-center gap-3.5 mb-1.5">
              <span className="text-xs sm:text-[13px] font-semibold tracking-[0.22em] text-amber-100/95 uppercase">
                MAEJO UNIVERSITY
              </span>
              <span className="h-[3px] w-14 bg-mju-gold rounded-full" />
            </div>
            <h2 className="text-2xl sm:text-[38px] font-bold text-white tracking-tight leading-tight drop-shadow-sm">
              ระบบจัดการถอนรายวิชา
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] text-emerald-50/90 font-normal leading-relaxed">
              จัดการรายวิชาที่ลงทะเบียนเรียน ตรวจสอบผลการเรียน
              <br className="hidden sm:inline" /> และคำนวณ GPA อย่างเป็นระบบ
            </p>
          </div>
        </section>

        {/* ==================== MAIN DASHBOARD GRID ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN (8 cols): ADD COURSE + ENROLLED LIST */}
          <div className="lg:col-span-8 space-y-5">
            {/* 1. Add Course Form Card */}
            <section
              id="section-add-course"
              className="bg-white rounded-[20px] shadow-soft border border-slate-100/90 p-5 sm:p-6"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-mju-dark text-white flex items-center justify-center shadow-sm">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="18"
                      rx="4"
                      strokeWidth={1.8}
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v8m4-4H8"
                    />
                  </svg>
                </div>
                <h3 className="text-lg sm:text-[19px] font-bold text-mju-dark">
                  เพิ่มรายวิชา
                </h3>
              </div>

              <form onSubmit={handleAddCourse} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                  {/* Course Code */}
                  <div>
                    <label
                      htmlFor="course-code"
                      className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-800 mb-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-mju-green"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                      รหัสวิชา <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="course-code"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="เช่น CS101, MATH201"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300/90 bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-2 focus:ring-mju-green/15 outline-none transition-all uppercase"
                    />
                  </div>

                  {/* Course Name (TH) */}
                  <div>
                    <label
                      htmlFor="course-name-th"
                      className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-800 mb-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-mju-green"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                      ชื่อวิชา (ไทย) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="course-name-th"
                      required
                      value={nameTH}
                      onChange={(e) => setNameTH(e.target.value)}
                      placeholder="เช่น การเขียนโปรแกรมคอมพิวเตอร์"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300/90 bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-2 focus:ring-mju-green/15 outline-none transition-all"
                    />
                  </div>

                  {/* Course Name (EN) */}
                  <div>
                    <label
                      htmlFor="course-name-en"
                      className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-800 mb-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-mju-green"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                        />
                      </svg>
                      ชื่อวิชา (อังกฤษ)
                    </label>
                    <input
                      type="text"
                      id="course-name-en"
                      value={nameEN}
                      onChange={(e) => setNameEN(e.target.value)}
                      placeholder="เช่น Computer Programming"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300/90 bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-2 focus:ring-mju-green/15 outline-none transition-all"
                    />
                  </div>

                  {/* Credits */}
                  <div>
                    <label
                      htmlFor="course-credits"
                      className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-800 mb-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-mju-green"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 3l9 4.5-9 4.5-9-4.5L12 3zm0 9l9 4.5-9 4.5-9-4.5L12 12z"
                        />
                      </svg>
                      หน่วยกิต <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="course-credits"
                      required
                      value={credit}
                      onChange={(e) => setCredit(e.target.value)}
                      className="mju-select w-full px-3.5 py-2.5 rounded-lg border border-slate-300/90 bg-white text-sm text-slate-800 focus:border-mju-green focus:ring-2 focus:ring-mju-green/15 outline-none transition-all cursor-pointer"
                    >
                      <option value="" disabled>
                        เลือกจำนวนหน่วยกิต
                      </option>
                      <option value="1">1 หน่วยกิต</option>
                      <option value="2">2 หน่วยกิต</option>
                      <option value="3">3 หน่วยกิต</option>
                      <option value="4">4 หน่วยกิต</option>
                    </select>
                  </div>

                  {/* Instructor */}
                  <div>
                    <label
                      htmlFor="course-instructor"
                      className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-800 mb-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-mju-green"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      อาจารย์ผู้สอน <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="course-instructor"
                      required
                      value={teacher}
                      onChange={(e) => setTeacher(e.target.value)}
                      placeholder="เช่น ผศ.ดร.สมชาย ใจดี"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300/90 bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-2 focus:ring-mju-green/15 outline-none transition-all"
                    />
                  </div>

                  {/* Grade */}
                  <div>
                    <label
                      htmlFor="course-grade"
                      className="flex items-center gap-2 text-[13.5px] font-semibold text-slate-800 mb-1.5"
                    >
                      <svg
                        className="w-4 h-4 text-mju-green"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                      เกรดที่ได้รับ
                    </label>
                    <select
                      id="course-grade"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="mju-select w-full px-3.5 py-2.5 rounded-lg border border-slate-300/90 bg-white text-sm text-slate-800 focus:border-mju-green focus:ring-2 focus:ring-mju-green/15 outline-none transition-all cursor-pointer"
                    >
                      {Object.keys(GRADE_POINTS).map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Submit Button with MJU Gold Right Corner Accent */}
                <div className="pt-1">
                  <button
                    type="submit"
                    className="relative w-full overflow-hidden mju-btn-gradient text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md active:scale-[0.99] transition-all flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    <span className="w-5 h-5 rounded-full border-[1.8px] border-white/90 flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.8}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </span>
                    <span className="text-[15px] tracking-wide">
                      เพิ่มรายวิชา
                    </span>
                    <svg
                      className="absolute right-0 top-0 h-full w-14 pointer-events-none"
                      viewBox="0 0 60 52"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M60,8 C48,30 34,44 10,52 L60,52 Z"
                        fill="#E5B22C"
                      />
                    </svg>
                  </button>
                </div>
              </form>
            </section>

            {/* 2. Enrolled Courses List Card */}
            <section
              id="section-enrolled"
              className="bg-white rounded-[20px] shadow-soft border border-slate-100/90 p-5 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <svg
                    className="w-5 h-5 text-mju-green"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3l9 4.5-9 4.5-9-4.5L12 3zm0 9l9 4.5-9 4.5-9-4.5L12 12z"
                    />
                  </svg>
                  <h3 className="text-lg sm:text-[18px] font-bold text-mju-dark">
                    รายวิชาที่ลงทะเบียน
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  {courses.length > 0 && (
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="ค้นหารหัส หรือชื่อวิชา..."
                        className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-mju-green outline-none w-44 sm:w-52 transition-all"
                      />
                      <svg
                        className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                  )}
                  <span className="text-sm font-semibold text-mju-dark">
                    ทั้งหมด {courses.length} วิชา
                  </span>
                </div>
              </div>

              {courses.length === 0 ? (
                <div className="rounded-xl bg-[#F4F5F6] py-7 px-6 flex items-center justify-center gap-4 text-left">
                  <svg
                    className="w-10 h-10 text-slate-400/80 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  <div className="leading-snug">
                    <p className="text-[14px] font-medium text-slate-700">
                      ยังไม่มีรายวิชาในระบบ
                    </p>
                    <p className="text-[14px] font-medium text-slate-600">
                      กรุณาเพิ่มรายวิชาใหม่
                    </p>
                  </div>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 py-8 text-center text-sm text-slate-400">
                  ไม่พบรายวิชาที่ตรงกับคำค้นหา "{searchQuery}"
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredCourses.map((c) => (
                    <div
                      key={c.id}
                      className="animate-fade-in group rounded-2xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:border-mju-green/40 hover:shadow-sm p-4 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-lg bg-mju-green text-white text-xs font-bold tracking-wide">
                            {c.code}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium">
                            {c.credit} หน่วยกิต
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm sm:text-base truncate">
                          {c.nameTH}
                        </h4>
                        {c.nameEN && (
                          <p className="text-xs text-slate-500 truncate">
                            {c.nameEN}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <svg
                            className="w-3.5 h-3.5 text-slate-400"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                          {c.teacher}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-400">เกรด:</span>
                          <select
                            value={c.grade}
                            onChange={(e) => {
                              updateCourseGrade(c.id, e.target.value);
                              showToast(
                                `อัปเดตเกรดวิชา ${c.code} เป็น ${e.target.value}`,
                                "success"
                              );
                            }}
                            className={`mju-select text-xs font-bold px-2.5 py-1.5 pr-7 rounded-xl border cursor-pointer outline-none transition-all ${getGradeBadgeStyle(
                              c.grade
                            )}`}
                          >
                            {Object.keys(GRADE_POINTS).map((g) => (
                              <option key={g} value={g}>
                                {g}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => setPendingDrop(c)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-600 hover:text-white transition-all active:scale-95 cursor-pointer"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2.2}
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          ถอนวิชา
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN (4 cols): GPA SUMMARY + DROPPED LIST */}
          <div className="lg:col-span-4 space-y-5">
            {/* 1. Academic Summary (GPA) Card */}
            <section className="bg-white rounded-[20px] shadow-soft border border-slate-100/90 overflow-hidden">
              <div className="relative bg-gradient-to-r from-mju-dark to-mju-green px-5 py-3.5 flex items-center gap-2.5">
                <svg
                  className="w-6 h-6 text-white flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
                  <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z" />
                </svg>
                <h3 className="text-[17px] font-bold text-white tracking-wide">
                  สรุปผลการเรียน
                </h3>
                <svg
                  className="absolute right-0 top-0 h-full w-16 pointer-events-none"
                  viewBox="0 0 64 56"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M64,0 C50,28 34,46 6,56 L64,56 Z"
                    fill="#E5B22C"
                  />
                </svg>
              </div>

              <div className="px-6 pt-5 pb-6 text-center">
                <p className="text-[14px] font-bold text-slate-800 mb-2">
                  GPA (เฉลี่ยสะสม)
                </p>

                <div className="relative inline-flex items-center justify-center gap-2 px-7 py-2 rounded-full bg-[#FBF8EE]">
                  {/* Left Golden Laurel Branch */}
                  <svg
                    className="w-8 h-12 text-[#DFA933] flex-shrink-0 -ml-2"
                    viewBox="0 0 38 56"
                    fill="currentColor"
                  >
                    <path
                      d="M30 52 C16 45 9 30 12 12 C13 8 15 5 17 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <ellipse
                      cx="13.5"
                      cy="9"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(-28 13.5 9)"
                    />
                    <ellipse
                      cx="8.5"
                      cy="18"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(-18 8.5 18)"
                    />
                    <ellipse
                      cx="8"
                      cy="28"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(4 8 28)"
                    />
                    <ellipse
                      cx="11.5"
                      cy="38"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(24 11.5 38)"
                    />
                    <ellipse
                      cx="19"
                      cy="46"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(45 19 46)"
                    />
                  </svg>

                  <span className="text-[46px] leading-none font-extrabold text-mju-dark tracking-tight tabular-nums px-1">
                    {currentGpa.toFixed(2)}
                  </span>

                  {/* Right Golden Laurel Branch */}
                  <svg
                    className="w-8 h-12 text-[#DFA933] flex-shrink-0 -mr-2 -scale-x-100"
                    viewBox="0 0 38 56"
                    fill="currentColor"
                  >
                    <path
                      d="M30 52 C16 45 9 30 12 12 C13 8 15 5 17 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <ellipse
                      cx="13.5"
                      cy="9"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(-28 13.5 9)"
                    />
                    <ellipse
                      cx="8.5"
                      cy="18"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(-18 8.5 18)"
                    />
                    <ellipse
                      cx="8"
                      cy="28"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(4 8 28)"
                    />
                    <ellipse
                      cx="11.5"
                      cy="38"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(24 11.5 38)"
                    />
                    <ellipse
                      cx="19"
                      cy="46"
                      rx="2.6"
                      ry="5.5"
                      transform="rotate(45 19 46)"
                    />
                  </svg>
                </div>

                {courses.length > 0 && (
                  <div className="mt-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${
                        currentGpa >= 3.5
                          ? "bg-emerald-100 text-mju-dark"
                          : currentGpa >= 3.0
                          ? "bg-mju-light text-mju-green"
                          : currentGpa >= 2.0
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {currentGpa >= 3.5
                        ? "★ ผลการเรียนดีเยี่ยม (เกียรตินิยม)"
                        : currentGpa >= 3.0
                        ? "ผลการเรียนระดับดี"
                        : currentGpa >= 2.0
                        ? "สถานะปกติ (ผ่านเกณฑ์)"
                        : "ควรระวัง (ต่ำกว่าเกณฑ์ 2.00)"}
                    </span>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-2 gap-2">
                  <div className="flex items-start justify-center gap-2.5">
                    <svg
                      className="w-5 h-5 text-mju-green mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.9}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                    <div className="text-left leading-snug">
                      <p className="text-[12.5px] font-medium text-slate-600">
                        จำนวนรายวิชา
                      </p>
                      <p className="text-[18px] font-extrabold text-slate-900">
                        {courses.length}{" "}
                        <span className="text-[13px] font-bold text-slate-800">
                          วิชา
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start justify-center gap-2.5">
                    <svg
                      className="w-5 h-5 text-mju-green mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.9}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 3l9 4.5-9 4.5-9-4.5L12 3zm0 9l9 4.5-9 4.5-9-4.5L12 12z"
                      />
                    </svg>
                    <div className="text-left leading-snug">
                      <p className="text-[12.5px] font-medium text-slate-600">
                        หน่วยกิตรวม
                      </p>
                      <p className="text-[18px] font-extrabold text-slate-900">
                        {totalCredits}{" "}
                        <span className="text-[13px] font-bold text-slate-800">
                          หน่วยกิต
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Dropped Courses Card */}
            <section
              id="section-dropped"
              className="bg-white rounded-[20px] shadow-soft border border-slate-100/90 overflow-hidden"
            >
              <div className="bg-[#FCFBF4] border-b border-amber-100/70 px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <svg
                    className="w-5 h-5 text-mju-gold"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                    />
                  </svg>
                  <h3 className="text-[17px] font-bold text-mju-dark">
                    รายวิชาที่ถอนแล้ว
                  </h3>
                </div>
                <span className="text-sm font-semibold text-mju-dark">
                  {droppedCourses.length} วิชา
                </span>
              </div>

              <div className="p-5 space-y-3">
                {droppedCourses.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center text-center">
                    <svg
                      className="w-12 h-12 text-slate-400/80 mb-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.7}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h4m-4 4h2m4 4H7a2 2 0 01-2-2V6a2 2 0 012-2h6l5 5v3"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.5 15.5l4 4m0-4l-4 4"
                      />
                    </svg>
                    <p className="text-[14px] font-medium text-slate-700">
                      ยังไม่มีรายวิชาที่ถอน
                    </p>
                  </div>
                ) : (
                  droppedCourses.map((c) => (
                    <div
                      key={c.id}
                      className="animate-fade-in rounded-2xl border border-amber-100 bg-amber-50/40 p-3.5 space-y-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                            {c.code}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md bg-red-100 text-red-700 text-[10px] font-bold">
                            W
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {c.credit} นก.
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-700 mt-1 line-through decoration-slate-400/70 truncate">
                          {c.nameTH}
                        </p>
                        {c.dropReason && (
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            เหตุผล: {c.dropReason}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-amber-100/80">
                        <span className="text-[11px] text-slate-400">
                          ถอนเมื่อ {c.droppedAt || "-"}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              restoreCourse(c.id);
                              showToast(
                                `กู้คืนรายวิชา ${c.code} กลับสู่ระบบแล้ว`,
                                "success"
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-mju-light text-mju-green hover:bg-mju-green hover:text-white transition-colors cursor-pointer"
                          >
                            กู้คืน
                          </button>
                          <button
                            onClick={() => {
                              removeDroppedCourse(c.id);
                              showToast(
                                `ลบประวัติวิชา ${c.code} ออกจากรายการแล้ว`,
                                "info"
                              );
                            }}
                            title="ลบออกจากประวัติ"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="relative mt-auto pt-4">
        <div className="w-full h-7 overflow-hidden pointer-events-none">
          <svg
            viewBox="0 0 1440 40"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <path d="M0,4 Q120,0 290,40 L0,40 Z" fill="#E5B22C" />
            <path d="M1440,4 Q1320,0 1150,40 L1440,40 Z" fill="#E5B22C" />
          </svg>
        </div>
        <div className="bg-[#004A26] text-emerald-50/95 py-3.5 px-4 text-center text-xs sm:text-[13px] font-normal">
          © 2025 มหาวิทยาลัยแม่โจ้ (Maejo University) | ระบบจัดการถอนรายวิชา
          (Course Drop System)
        </div>
      </footer>

      {/* ==================== CONFIRM DROP MODAL ==================== */}
      {pendingDrop && (
        <div
          onClick={() => setPendingDrop(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 animate-fade-in"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-800">
                  ยืนยันการถอนรายวิชา
                </h4>
                <p className="text-xs text-slate-500">
                  รายวิชานี้จะถูกย้ายไปยังรายการที่ถอนแล้ว (W)
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-mju-green text-white text-xs font-bold">
                  {pendingDrop.code}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {pendingDrop.credit} หน่วยกิต • เกรด {pendingDrop.grade}
                </span>
              </div>
              <p className="font-bold text-slate-800 mt-2">
                {pendingDrop.nameTH}
              </p>
              {pendingDrop.nameEN && (
                <p className="text-xs text-slate-500">{pendingDrop.nameEN}</p>
              )}
              <p className="text-xs text-slate-500 mt-1">
                ผู้สอน: {pendingDrop.teacher}
              </p>
            </div>

            <div className="mb-5">
              <label
                htmlFor="drop-reason"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                เหตุผลการถอนรายวิชา (ไม่บังคับ)
              </label>
              <select
                id="drop-reason"
                value={dropReason}
                onChange={(e) => setDropReason(e.target.value)}
                className="mju-select w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-mju-green outline-none"
              >
                <option value="ภาระงาน/ตารางเรียนแน่นเกินไป">
                  ภาระงาน/ตารางเรียนแน่นเกินไป
                </option>
                <option value="ต้องการรักษาเกรดเฉลี่ยสะสม (GPA)">
                  ต้องการรักษาเกรดเฉลี่ยสะสม (GPA)
                </option>
                <option value="ลงทะเบียนผิดหมู่เรียนหรือผิดรายวิชา">
                  ลงทะเบียนผิดหมู่เรียนหรือผิดรายวิชา
                </option>
                <option value="เหตุผลส่วนตัวอื่นๆ">เหตุผลส่วนตัวอื่นๆ</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDrop(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDrop}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors cursor-pointer"
              >
                ยืนยันการถอนวิชา
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== USER GUIDE MODAL ==================== */}
      {guideOpen && (
        <div
          onClick={() => setGuideOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-fade-in"
          >
            <div className="bg-gradient-to-r from-mju-dark to-mju-green px-6 py-4 flex items-center justify-between text-white">
              <h4 className="text-base font-bold">
                คู่มือการใช้งานระบบจัดการถอนรายวิชา
              </h4>
              <button
                onClick={() => setGuideOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm text-slate-600 max-h-[70vh] overflow-y-auto">
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-mju-light text-mju-green font-bold flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <div>
                  <p className="font-semibold text-slate-800">
                    เพิ่มรายวิชาที่ลงทะเบียน
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed">
                    กรอกรหัสวิชา ชื่อวิชา หน่วยกิต อาจารย์ผู้สอน
                    และเกรดที่คาดว่าจะได้รับ จากนั้นกดปุ่ม{" "}
                    <strong>เพิ่มรายวิชา</strong> ระบบจะคำนวณ GPA ให้ทันที
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-mju-light text-mju-green font-bold flex items-center justify-center flex-shrink-0">
                  2
                </span>
                <div>
                  <p className="font-semibold text-slate-800">
                    จำลองการถอนรายวิชา (Drop / W)
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed">
                    กดปุ่ม <strong>ถอนวิชา</strong> ในรายการที่ลงทะเบียน
                    เพื่อดูผลกระทบต่อ GPA และหน่วยกิตรวม
                    โดยรายวิชาที่ถอนจะไม่ถูกนำมาคิดเกรดเฉลี่ย
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-mju-light text-mju-green font-bold flex items-center justify-center flex-shrink-0">
                  3
                </span>
                <div>
                  <p className="font-semibold text-slate-800">
                    กู้คืนรายวิชาได้ตลอดเวลา
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed">
                    หากเปลี่ยนใจ สามารถกดปุ่ม <strong>กู้คืน</strong> ในกล่อง
                    "รายวิชาที่ถอนแล้ว"
                    เพื่อนำรายวิชากลับเข้าสู่การคำนวณได้ทันที
                  </p>
                </div>
              </div>

              <div className="mt-2 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-mju-dark mb-2.5">
                  เกณฑ์ค่าระดับคะแนน (Grade Points)
                </p>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {Object.entries(GRADE_POINTS).map(([g, pts]) => (
                    <div
                      key={g}
                      className="bg-white p-1.5 rounded-lg border border-slate-100"
                    >
                      <span className="font-bold text-mju-green">{g}</span> ={" "}
                      {pts.toFixed(1)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  handleLoadSamples();
                  setGuideOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-mju-light text-mju-green hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                โหลดรายวิชาตัวอย่าง
              </button>
              <button
                onClick={() => setGuideOpen(false)}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-mju-green text-white hover:bg-mju-dark transition-colors cursor-pointer"
              >
                เข้าใจแล้ว
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TOAST NOTIFICATION ==================== */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fade-in flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-xs sm:text-sm font-medium ${
              t.type === "success"
                ? "bg-mju-dark text-white border-mju-gold/40"
                : t.type === "warning"
                ? "bg-amber-600 text-white border-amber-400/40"
                : t.type === "error"
                ? "bg-red-600 text-white border-red-400/40"
                : "bg-slate-800 text-white border-slate-600"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current opacity-80" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
