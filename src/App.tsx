import { useState, type FormEvent } from "react";
import {
  useCourseStore,
  GRADE_POINTS,
  type Course,
} from "./store/CourseStore";
import CustomSelect, { type SelectOption } from "./components/CustomSelect";

const MJU_LOGO_URL =
  "https://thumb.wikimedia.org/wikipedia/th/thumb/b/b7/MJU_LOGO.svg/960px-MJU_LOGO.svg.png?utm_source=th.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail";

const RING_CIRCUMFERENCE = 2 * Math.PI * 66;

const GRADE_OPTIONS: SelectOption[] = [
  { value: "A", label: "4.00 — ดีเยี่ยม", sublabel: "4.00", badgeClass: "bg-emerald-50 text-mju-dark border-emerald-200" },
  { value: "B+", label: "3.50 — ดีมาก", sublabel: "3.50", badgeClass: "bg-emerald-50 text-mju-dark border-emerald-200" },
  { value: "B", label: "3.00 — ดี", sublabel: "3.00", badgeClass: "bg-teal-50 text-teal-800 border-teal-200" },
  { value: "C+", label: "2.50 — ค่อนข้างดี", sublabel: "2.50", badgeClass: "bg-teal-50 text-teal-800 border-teal-200" },
  { value: "C", label: "2.00 — ปานกลาง", sublabel: "2.00", badgeClass: "bg-amber-50 text-amber-800 border-amber-200" },
  { value: "D+", label: "1.50 — อ่อน", sublabel: "1.50", badgeClass: "bg-amber-50 text-amber-800 border-amber-200" },
  { value: "D", label: "1.00 — อ่อนมาก", sublabel: "1.00", badgeClass: "bg-rose-50 text-rose-700 border-rose-200" },
  { value: "F", label: "0.00 — ตก", sublabel: "0.00", badgeClass: "bg-rose-50 text-rose-700 border-rose-200" },
];

const DROP_REASON_OPTIONS: SelectOption[] = [
  { value: "ภาระงาน/ตารางเรียนแน่นเกินไป", label: "ภาระงาน/ตารางเรียนแน่นเกินไป" },
  { value: "ต้องการรักษาเกรดเฉลี่ยสะสม (GPA)", label: "ต้องการรักษาเกรดเฉลี่ยสะสม (GPA)" },
  { value: "ลงทะเบียนผิดหมู่เรียนหรือผิดรายวิชา", label: "ลงทะเบียนผิดหมู่เรียนหรือผิดรายวิชา" },
  { value: "เหตุผลส่วนตัวอื่นๆ", label: "เหตุผลส่วนตัวอื่นๆ" },
];

type ToastItem = {
  id: number;
  message: string;
  type: "success" | "warning" | "error" | "info";
};

function getGradeBadgeStyle(grade: string) {
  if (grade === "A" || grade === "B+")
    return "bg-emerald-50 text-mju-dark border-emerald-200";
  if (grade === "B" || grade === "C+")
    return "bg-teal-50 text-teal-800 border-teal-200";
  if (grade === "C" || grade === "D+")
    return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
}

function getGradeAccentBar(grade: string) {
  if (grade === "A" || grade === "B+") return "bg-mju-green";
  if (grade === "B" || grade === "C+") return "bg-teal-500";
  if (grade === "C" || grade === "D+") return "bg-amber-400";
  return "bg-rose-500";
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
  const [credit, setCredit] = useState<number>(3);
  const [teacher, setTeacher] = useState("");
  const [grade, setGrade] = useState("A");

  // UI states
  const [activeTab, setActiveTab] = useState<"home" | "enrolled" | "dropped">(
    "home"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formCollapsed, setFormCollapsed] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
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
    if (!code.trim() || !nameTH.trim() || !teacher.trim()) {
      showToast("กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบถ้วน", "error");
      return;
    }

    const ok = addCourse({
      code: code.trim().toUpperCase(),
      nameTH: nameTH.trim(),
      nameEN: nameEN.trim(),
      credit,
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

    showToast(
      `เพิ่มรายวิชา ${code.trim().toUpperCase()} เรียบร้อยแล้ว`,
      "success"
    );
    setCode("");
    setNameTH("");
    setNameEN("");
    setCredit(3);
    setTeacher("");
    setGrade("A");
  };

  const handleResetForm = () => {
    setCode("");
    setNameTH("");
    setNameEN("");
    setCredit(3);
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
    const isMobile = window.innerWidth < 1024;
    if (tab === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tab === "enrolled") {
      if (isMobile) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document
          .getElementById("section-enrolled")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else if (tab === "dropped") {
      setTimeout(() => {
        document
          .getElementById("section-dropped")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 60);
    }
  };

  const currentGpa = gpa();
  const totalCredits = courses.reduce((sum, c) => sum + c.credit, 0);
  const gpaProgress = Math.min(Math.max(currentGpa / 4.0, 0), 1);
  const ringOffset = RING_CIRCUMFERENCE * (1 - gpaProgress);
  const creditPercent = Math.min((totalCredits / 22) * 100, 100);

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
    <div className="min-h-screen flex flex-col antialiased selection:bg-mju-green selection:text-white pb-[72px] lg:pb-0">
      {/* ==================== GLASSMORPHISM HEADER / NAVBAR ==================== */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-[1240px] mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[64px] sm:h-[74px] gap-3">
            {/* Brand Logo & Titles */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex-shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-mju-light to-white p-1 ring-1 ring-mju-green/20 shadow-sm flex items-center justify-center overflow-hidden">
                <img
                  src={MJU_LOGO_URL}
                  alt="ตราสัญลักษณ์มหาวิทยาลัยแม่โจ้"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="leading-tight min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-[15px] sm:text-[17px] font-bold text-slate-900 tracking-tight truncate">
                    มหาวิทยาลัยแม่โจ้
                  </h1>
                  <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-md bg-mju-light text-mju-green text-[10px] font-bold tracking-wider uppercase">
                    MJU
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-500 truncate">
                  ระบบจัดการถอนรายวิชา • Course Drop
                </p>
              </div>
            </div>

            {/* Segmented Pill Desktop Navigation */}
            <nav
              className="hidden lg:flex items-center bg-slate-100/85 p-1.5 rounded-2xl border border-slate-200/60 gap-1"
              aria-label="เมนูหลัก"
            >
              <button
                onClick={() => switchTab("home")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === "home"
                    ? "bg-white text-mju-dark shadow-sm font-semibold"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                <svg
                  className={`w-4 h-4 ${
                    activeTab === "home" ? "text-mju-green" : ""
                  }`}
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
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === "enrolled"
                    ? "bg-white text-mju-dark shadow-sm font-semibold"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                <svg
                  className={`w-4 h-4 ${
                    activeTab === "enrolled" ? "text-mju-green" : ""
                  }`}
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
                รายวิชาที่ลงทะเบียน
                {courses.length > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-mju-green text-white">
                    {courses.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => switchTab("dropped")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === "dropped"
                    ? "bg-white text-mju-dark shadow-sm font-semibold"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                <svg
                  className={`w-4 h-4 ${
                    activeTab === "dropped" ? "text-mju-goldDark" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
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
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-white">
                    {droppedCourses.length}
                  </span>
                )}
              </button>
            </nav>

            {/* Right Action */}
            <div className="hidden lg:flex items-center gap-2">
              <button
                onClick={() => setGuideOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-medium text-slate-600 hover:text-mju-dark hover:bg-slate-100/90 border border-transparent hover:border-slate-200/80 transition-all cursor-pointer"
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
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                คู่มือการใช้งาน
              </button>
            </div>

            {/* Mobile Notification & Menu Buttons */}
            <div className="flex lg:hidden items-center gap-1">
              <button
                onClick={() =>
                  showToast(
                    courses.length > 0
                      ? `ลงทะเบียน ${courses.length} วิชา • GPA ${currentGpa.toFixed(2)}`
                      : "ยังไม่มีรายวิชาที่ลงทะเบียนในขณะนี้",
                    "info"
                  )
                }
                className="relative w-11 h-11 rounded-xl text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="การแจ้งเตือน"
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
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {courses.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-mju-green ring-2 ring-white" />
                )}
              </button>
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="w-11 h-11 rounded-xl text-slate-600 hover:bg-slate-100 flex items-center justify-center focus:outline-none transition-colors cursor-pointer"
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
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white/95 backdrop-blur-xl px-4 pt-2 pb-4 space-y-1.5 shadow-xl">
            <button
              onClick={() => switchTab("home")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-mju-light text-mju-green"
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
      <main className="flex-1 w-full max-w-[1240px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-6">
        {/* ==================== CINEMATIC PHOTO HERO BANNER (Screen 1 on mobile, always on desktop) ==================== */}
        <section
          className={`${
            activeTab === "home" ? "flex" : "hidden lg:flex"
          } relative rounded-[22px] sm:rounded-[28px] overflow-hidden shadow-hero bg-mju-deep border border-white/15 min-h-[210px] sm:min-h-[250px] items-center`}
        >
          {/* Full-Bleed Photorealistic Maejo Campus Photo */}
          <img
            src="/maejo-campus.jpg"
            alt="มหาวิทยาลัยแม่โจ้ เชียงใหม่"
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
          />

          {/* Smooth Cinematic Emerald Gradient Scrim */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(100deg, rgba(2, 44, 24, 0.96) 0%, rgba(0, 68, 36, 0.88) 45%, rgba(0, 75, 39, 0.5) 72%, rgba(2, 44, 24, 0.18) 100%)",
            }}
          />
          <div className="absolute inset-0 bg-mju-deep/35 sm:hidden pointer-events-none" />

          {/* Subtle Bottom Gold Hairline Accent */}
          <div className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-mju-gold via-amber-300 to-transparent opacity-90" />

          {/* Hero Content */}
          <div className="relative z-10 px-5 sm:px-10 py-6 sm:py-10 w-full max-w-2xl">
            {/* Live Glass Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 mb-3 sm:mb-4 max-w-full">
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="text-[10.5px] sm:text-xs font-medium text-emerald-50 tracking-wide truncate">
                MAEJO UNIVERSITY • ระบบจัดการถอนรายวิชา (W)
              </span>
            </div>

            <h2 className="text-[22px] sm:text-4xl font-bold text-white tracking-tight leading-[1.2] drop-shadow-sm">
              ระบบจัดการถอนรายวิชา
            </h2>
            <p className="mt-2 text-xs sm:text-[15px] text-emerald-50/90 font-light leading-relaxed max-w-lg">
              วางแผนการลงทะเบียน ตรวจสอบผลกระทบต่อเกรดเฉลี่ยสะสม (GPA)
              และจัดการรายวิชาที่ต้องการถอนได้อย่างแม่นยำและเป็นระบบ
            </p>

            {/* Quick Action Pills */}
            <div className="mt-4 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
              <button
                onClick={handleLoadSamples}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-mju-gold hover:bg-amber-400 text-mju-deep font-semibold text-xs sm:text-[13px] shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                <span className="truncate">โหลดวิชาตัวอย่าง</span>
              </button>
              <button
                onClick={() => setGuideOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/22 text-white border border-white/20 backdrop-blur-md font-medium text-xs sm:text-[13px] transition-all cursor-pointer"
              >
                <svg
                  className="w-4 h-4 text-mju-gold flex-shrink-0"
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
                <span className="truncate">คู่มือ &amp; เกณฑ์เกรด</span>
              </button>
            </div>
          </div>
        </section>

        {/* ==================== BENTO DASHBOARD GRID (2-Screen on mobile, 12-Col Bento on desktop) ==================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* LEFT COLUMN (8 cols on desktop): ADD COURSE + ENROLLED LIST */}
          <div className="lg:col-span-8 space-y-5 lg:space-y-6 order-2 lg:order-1">
            {/* 1. Add Course Form Card (Screen 1 on mobile, always on desktop) */}
            <section
              id="section-add-course"
              className={`${
                activeTab === "home" ? "block" : "hidden lg:block"
              } bg-white rounded-[24px] shadow-bento border border-slate-200/70 p-5 sm:p-7 transition-shadow hover:shadow-bento-hover`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-mju-green to-mju-dark text-white flex items-center justify-center shadow-glow-green flex-shrink-0">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                      เพิ่มรายวิชาลงทะเบียน
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      กรอกรายละเอียดรายวิชาเพื่อคำนวณหน่วยกิตและ GPA อัตโนมัติ
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormCollapsed((v) => !v)}
                  aria-label={formCollapsed ? "ขยายฟอร์ม" : "ย่อฟอร์ม"}
                  className="lg:hidden w-11 h-11 rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center flex-shrink-0 cursor-pointer"
                >
                  <svg
                    className={`w-5 h-5 transition-transform duration-200 ${
                      formCollapsed ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 15l7-7 7 7"
                    />
                  </svg>
                </button>
              </div>

              <form
                onSubmit={handleAddCourse}
                className={`${
                  formCollapsed ? "hidden lg:block" : "block"
                } mt-5 sm:mt-6 space-y-5`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {/* Course Code */}
                  <div>
                    <label
                      htmlFor="course-code"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      รหัสวิชา <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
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
                            d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"
                          />
                        </svg>
                      </span>
                      <input
                        type="text"
                        id="course-code"
                        required
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="เช่น CS101, MATH201"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-4 focus:ring-mju-green/10 outline-none transition-all uppercase"
                      />
                    </div>
                  </div>

                  {/* Course Name (TH) */}
                  <div>
                    <label
                      htmlFor="course-name-th"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      ชื่อวิชา (ภาษาไทย){" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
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
                            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                          />
                        </svg>
                      </span>
                      <input
                        type="text"
                        id="course-name-th"
                        required
                        value={nameTH}
                        onChange={(e) => setNameTH(e.target.value)}
                        placeholder="เช่น การเขียนโปรแกรมคอมพิวเตอร์"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-4 focus:ring-mju-green/10 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Course Name (EN) */}
                  <div>
                    <label
                      htmlFor="course-name-en"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      ชื่อวิชา (ภาษาอังกฤษ){" "}
                      <span className="text-slate-400 font-normal">
                        (ไม่บังคับ)
                      </span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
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
                            d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                          />
                        </svg>
                      </span>
                      <input
                        type="text"
                        id="course-name-en"
                        value={nameEN}
                        onChange={(e) => setNameEN(e.target.value)}
                        placeholder="เช่น Computer Programming"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-4 focus:ring-mju-green/10 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Instructor */}
                  <div>
                    <label
                      htmlFor="course-instructor"
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      อาจารย์ผู้สอน <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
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
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </span>
                      <input
                        type="text"
                        id="course-instructor"
                        required
                        value={teacher}
                        onChange={(e) => setTeacher(e.target.value)}
                        placeholder="เช่น ผศ.ดร.สมชาย ใจดี"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:border-mju-green focus:ring-4 focus:ring-mju-green/10 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Interactive Credit Pills */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      จำนวนหน่วยกิต <span className="text-rose-500">*</span>
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 2, 3, 4].map((val) => {
                        const selected = credit === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setCredit(val)}
                            className={`py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer ${
                              selected
                                ? "border-2 border-mju-green bg-mju-light font-bold text-mju-dark shadow-sm"
                                : "border border-slate-200 bg-slate-50/70 font-semibold text-slate-600 hover:border-mju-green/50 hover:bg-white"
                            }`}
                          >
                            {val} นก.
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Grade */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      เกรดที่ได้รับ / คาดว่าจะได้
                    </label>
                    <CustomSelect
                      value={grade}
                      onChange={setGrade}
                      options={GRADE_OPTIONS}
                    />
                  </div>
                </div>

                {/* Submit & Reset */}
                <div className="pt-1 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    className="w-full sm:flex-1 mju-btn-modern text-white font-semibold py-3 px-6 rounded-xl shadow-glow-green hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
                  >
                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </span>
                    <span className="text-sm tracking-wide">
                      เพิ่มรายวิชาเข้าสู่ระบบ
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200/80 transition-colors cursor-pointer"
                  >
                    ล้างฟอร์ม
                  </button>
                </div>
              </form>
            </section>

            {/* 2. Enrolled Courses List Card (Screen 2 on mobile, always on desktop) */}
            <section
              id="section-enrolled"
              className={`${
                activeTab !== "home" ? "block" : "hidden lg:block"
              } bg-white rounded-[24px] shadow-bento border border-slate-200/70 p-5 sm:p-7`}
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-mju-light text-mju-green flex items-center justify-center flex-shrink-0">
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
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                      รายวิชาที่ลงทะเบียน
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      ทั้งหมด {courses.length} รายวิชา
                    </p>
                  </div>
                </div>

                {courses.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setMobileSearchOpen((v) => !v)}
                      aria-label="ค้นหารายวิชา"
                      className="sm:hidden w-11 h-11 rounded-full bg-slate-50 border border-slate-200/80 text-slate-600 flex items-center justify-center flex-shrink-0 cursor-pointer"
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
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </button>
                    <div className="hidden sm:block relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="ค้นหารหัส หรือชื่อวิชา..."
                        className="pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/80 focus:bg-white focus:border-mju-green focus:ring-2 focus:ring-mju-green/10 outline-none w-56 transition-all"
                      />
                      <svg
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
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
                  </>
                )}
              </div>

              {courses.length > 0 && mobileSearchOpen && (
                <div className="sm:hidden relative mb-4 animate-fade-in">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ค้นหารหัส ชื่อวิชา หรืออาจารย์..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-mju-green outline-none"
                  />
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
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

              {courses.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200/80 bg-slate-50/50 py-10 px-6 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 mb-3">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                    ยังไม่มีรายวิชาที่ลงทะเบียน
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    กรอกข้อมูลรายวิชาด้านบน หรือกดปุ่มด้านล่างเพื่อทดลองดูตัวอย่างการคำนวณ GPA
                  </p>
                  <button
                    onClick={handleLoadSamples}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-mju-light text-mju-green border border-slate-200 hover:border-mju-green/40 shadow-sm transition-all cursor-pointer"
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
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    โหลดวิชาตัวอย่าง 4 วิชา
                  </button>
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
                      className="animate-fade-in relative group rounded-2xl border border-slate-200/80 bg-white hover:border-mju-green/40 hover:shadow-md p-4 pl-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      {/* Left Grade Indicator Strip */}
                      <span
                        className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${getGradeAccentBar(
                          c.grade
                        )}`}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-lg bg-mju-dark text-white text-[11px] font-bold tracking-wide">
                            {c.code}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold">
                            {c.credit} หน่วยกิต
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm sm:text-[15px] truncate">
                          {c.nameTH}
                        </h4>
                        {c.nameEN && (
                          <p className="text-xs text-slate-400 truncate">
                            {c.nameEN}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                          <svg
                            className="w-3.5 h-3.5 text-slate-400 flex-shrink-0"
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
                          <span className="truncate">{c.teacher}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-medium text-slate-400">
                            เกรด
                          </span>
                          <CustomSelect
                            variant="compact"
                            align="right"
                            value={c.grade}
                            onChange={(val) => {
                              updateCourseGrade(c.id, val);
                              showToast(
                                `อัปเดตเกรดวิชา ${c.code} เป็น ${val}`,
                                "success"
                              );
                            }}
                            options={GRADE_OPTIONS}
                            triggerClassName={getGradeBadgeStyle(c.grade)}
                          />
                        </div>

                        <button
                          onClick={() => setPendingDrop(c)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-600 hover:text-white transition-all active:scale-95 cursor-pointer"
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

          {/* RIGHT COLUMN (4 cols on desktop; Screen 2 top GPA + Dropped on mobile) */}
          <div
            className={`${
              activeTab !== "home" ? "flex" : "hidden lg:flex"
            } flex-col lg:col-span-4 gap-5 lg:gap-6 lg:sticky lg:top-24 order-1 lg:order-2`}
          >
            {/* 1. Academic Summary (Circular GPA Gauge) */}
            <section className="bg-white rounded-[24px] shadow-bento border border-slate-200/70 overflow-hidden">
              <div className="px-6 pt-6 pb-2 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-mju-green" />
                  <h3 className="text-[15px] font-bold text-slate-900">
                    สรุปผลการเรียน
                  </h3>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">
                  GPAX Scale 4.00
                </span>
              </div>

              <div className="px-6 pt-3 pb-6 flex flex-col items-center">
                {/* Animated SVG Radial Progress Gauge */}
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                    <defs>
                      <linearGradient
                        id="gpaRingGrad"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="55%" stopColor="#006837" />
                        <stop offset="100%" stopColor="#E5B22C" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="80"
                      cy="80"
                      r="66"
                      fill="none"
                      stroke="#F1F5F9"
                      strokeWidth="12"
                    />
                    <circle
                      className="gpa-ring-progress"
                      cx="80"
                      cy="80"
                      r="66"
                      fill="none"
                      stroke="url(#gpaRingGrad)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                      GPA เฉลี่ย
                    </span>
                    <span className="text-[42px] leading-none font-extrabold text-slate-900 tracking-tight tabular-nums mt-1">
                      {currentGpa.toFixed(2)}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 mt-1">
                      จาก 4.00
                    </span>
                  </div>
                </div>

                {/* Academic Standing Pill */}
                <div className="mt-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full ${
                      courses.length === 0
                        ? "bg-slate-100 text-slate-500 font-medium"
                        : currentGpa >= 3.5
                        ? "bg-emerald-100 text-mju-dark font-semibold"
                        : currentGpa >= 3.0
                        ? "bg-mju-light text-mju-green font-semibold"
                        : currentGpa >= 2.0
                        ? "bg-amber-100 text-amber-800 font-semibold"
                        : "bg-rose-100 text-rose-700 font-semibold"
                    }`}
                  >
                    {courses.length === 0
                      ? "ยังไม่มีข้อมูลผลการเรียน"
                      : currentGpa >= 3.5
                      ? "★ ผลการเรียนดีเยี่ยม (เกียรตินิยม)"
                      : currentGpa >= 3.0
                      ? "ผลการเรียนระดับดี"
                      : currentGpa >= 2.0
                      ? "สถานะปกติ (ผ่านเกณฑ์)"
                      : "ควรระวัง (ต่ำกว่าเกณฑ์ 2.00)"}
                  </span>
                </div>

                {/* Mini Bento Stats Grid */}
                <div className="w-full mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50/90 border border-slate-100 p-3.5 flex flex-col">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-medium text-slate-500">
                        ลงทะเบียน
                      </span>
                      <span className="w-6 h-6 rounded-lg bg-mju-light text-mju-green flex items-center justify-center">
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
                            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                          />
                        </svg>
                      </span>
                    </div>
                    <p className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {courses.length}{" "}
                      <span className="text-xs font-semibold text-slate-500">
                        วิชา
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50/90 border border-slate-100 p-3.5 flex flex-col">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-medium text-slate-500">
                        หน่วยกิตรวม
                      </span>
                      <span className="w-6 h-6 rounded-lg bg-amber-50 text-mju-goldDark flex items-center justify-center">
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
                            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                          />
                        </svg>
                      </span>
                    </div>
                    <p className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {totalCredits}{" "}
                      <span className="text-xs font-semibold text-slate-500">
                        หน่วยกิต
                      </span>
                    </p>
                  </div>
                </div>

                {/* Credit Load Progress Bar */}
                <div className="w-full mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-medium mb-1.5">
                    <span className="text-slate-500">
                      ภาระหน่วยกิตต่อภาคเรียน
                    </span>
                    <span className="font-semibold text-slate-700 tabular-nums">
                      {totalCredits} / 22 หน่วยกิต
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-mju-green to-mju-gold transition-all duration-500"
                      style={{ width: `${creditPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Dropped Courses Card */}
            <section
              id="section-dropped"
              className="bg-white rounded-[24px] shadow-bento border border-slate-200/70 overflow-hidden"
            >
              <div className="px-6 py-4 bg-gradient-to-r from-amber-50/80 to-white border-b border-amber-100/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100/90 text-amber-700 flex items-center justify-center">
                    <svg
                      className="w-4 h-4"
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
                  </div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    รายวิชาที่ถอนแล้ว (W)
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  {droppedCourses.length} วิชา
                </span>
              </div>

              <div className="p-5 space-y-3">
                {droppedCourses.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center text-center">
                    <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 mb-2.5">
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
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
                    </div>
                    <p className="text-xs font-semibold text-slate-600">
                      ยังไม่มีรายวิชาที่ถอน
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      รายวิชาที่คุณกดถอนจะแสดงที่นี่
                    </p>
                  </div>
                ) : (
                  droppedCourses.map((c) => (
                    <div
                      key={c.id}
                      className="animate-fade-in rounded-2xl border border-amber-200/60 bg-amber-50/35 p-3.5 space-y-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[11px] font-bold">
                            {c.code}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-bold">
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
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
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

      {/* ==================== MODERN MINIMAL FOOTER ==================== */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white/75 backdrop-blur-md">
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-mju-gold/60 to-transparent" />
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-mju-green" />
            <span className="font-medium text-slate-700">
              มหาวิทยาลัยแม่โจ้ (Maejo University)
            </span>
          </div>
          <p>
            © 2026 ระบบจัดการถอนรายวิชา (Course Drop System) •
            ข้อมูลถูกจัดเก็บในเบราว์เซอร์ของคุณ
          </p>
        </div>
      </footer>

      {/* ==================== CONFIRM DROP MODAL (Bottom-sheet on mobile) ==================== */}
      {pendingDrop && (
        <div
          onClick={() => setPendingDrop(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-[28px] sm:rounded-[26px] shadow-2xl border border-slate-100 max-w-md w-full p-5 sm:p-6 animate-fade-in"
          >
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0 ring-1 ring-rose-100">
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
                <h4 className="text-base font-bold text-slate-900">
                  ยืนยันการถอนรายวิชา
                </h4>
                <p className="text-xs text-slate-500">
                  รายวิชานี้จะถูกย้ายไปยังรายการที่ถอนแล้ว (W) และไม่นำมาคิด GPA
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
              <p className="font-bold text-slate-900 mt-2">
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                เหตุผลการถอนรายวิชา
              </label>
              <CustomSelect
                value={dropReason}
                onChange={setDropReason}
                options={DROP_REASON_OPTIONS}
              />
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
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors cursor-pointer"
              >
                ยืนยันการถอนวิชา
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== USER GUIDE MODAL (Bottom-sheet on mobile) ==================== */}
      {guideOpen && (
        <div
          onClick={() => setGuideOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/45 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-[28px] sm:rounded-[26px] shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden animate-fade-in"
          >
            <div className="bg-gradient-to-r from-mju-deep via-mju-dark to-mju-green px-6 py-4 flex items-center justify-between text-white">
              <h4 className="text-base font-bold">คู่มือการใช้งานระบบ</h4>
              <button
                onClick={() => setGuideOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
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
              <div className="flex gap-3.5">
                <span className="w-7 h-7 rounded-xl bg-mju-light text-mju-green font-bold text-xs flex items-center justify-center flex-shrink-0">
                  1
                </span>
                <div>
                  <p className="font-semibold text-slate-900">
                    เพิ่มรายวิชาที่ลงทะเบียน
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed text-slate-500">
                    กรอกรหัสวิชา ชื่อวิชา อาจารย์ผู้สอน เลือกหน่วยกิตและเกรด
                    จากนั้นกด <strong>เพิ่มรายวิชาเข้าสู่ระบบ</strong> วงแหวน
                    GPA จะอัปเดตแบบเรียลไทม์
                  </p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <span className="w-7 h-7 rounded-xl bg-mju-light text-mju-green font-bold text-xs flex items-center justify-center flex-shrink-0">
                  2
                </span>
                <div>
                  <p className="font-semibold text-slate-900">
                    จำลองการถอนรายวิชา (Drop / W)
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed text-slate-500">
                    กดปุ่ม <strong>ถอนวิชา</strong>{" "}
                    เพื่อย้ายรายวิชาออกจากการคำนวณ GPA
                    และตรวจสอบว่าหน่วยกิตรวมยังคงอยู่ในเกณฑ์ที่เหมาะสม
                  </p>
                </div>
              </div>
              <div className="flex gap-3.5">
                <span className="w-7 h-7 rounded-xl bg-mju-light text-mju-green font-bold text-xs flex items-center justify-center flex-shrink-0">
                  3
                </span>
                <div>
                  <p className="font-semibold text-slate-900">
                    กู้คืนรายวิชาได้ทันที
                  </p>
                  <p className="text-xs mt-0.5 leading-relaxed text-slate-500">
                    หากต้องการนำรายวิชากลับมาคำนวณอีกครั้ง สามารถกดปุ่ม{" "}
                    <strong>กู้คืน</strong> ในกล่องรายวิชาที่ถอนแล้วได้ตลอดเวลา
                  </p>
                </div>
              </div>

              <div className="mt-2 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-bold text-slate-800 mb-2.5">
                  เกณฑ์ค่าระดับคะแนน (Grade Points)
                </p>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {Object.entries(GRADE_POINTS).map(([g, pts]) => (
                    <div
                      key={g}
                      className="bg-white py-2 px-1 rounded-xl border border-slate-100 shadow-sm"
                    >
                      <span className="font-bold text-mju-green">{g}</span> ={" "}
                      {pts.toFixed(1)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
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
                className="px-5 py-2 rounded-xl text-sm font-semibold mju-btn-modern text-white transition-all cursor-pointer"
              >
                เข้าใจแล้ว
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MOBILE BOTTOM NAVIGATION BAR ==================== */}
      <nav
        aria-label="เมนูมือถือ"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-[0_-6px_24px_rgba(2,44,24,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          <button
            onClick={() => switchTab("home")}
            className={`min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] transition-all cursor-pointer ${
              activeTab === "home"
                ? "bg-mju-light text-mju-green font-semibold"
                : "text-slate-500 font-medium hover:bg-slate-50"
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="truncate max-w-full">หน้าหลัก</span>
          </button>

          <button
            onClick={() => switchTab("enrolled")}
            className={`min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] transition-all cursor-pointer ${
              activeTab === "enrolled"
                ? "bg-mju-light text-mju-green font-semibold"
                : "text-slate-500 font-medium hover:bg-slate-50"
            }`}
          >
            <div className="relative">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              {courses.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-mju-green text-white text-[9px] font-bold flex items-center justify-center">
                  {courses.length}
                </span>
              )}
            </div>
            <span className="truncate max-w-full">ลงทะเบียน</span>
          </button>

          <button
            onClick={() => switchTab("dropped")}
            className={`min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] transition-all cursor-pointer ${
              activeTab === "dropped"
                ? "bg-amber-50 text-mju-goldDark font-semibold"
                : "text-slate-500 font-medium hover:bg-slate-50"
            }`}
          >
            <div className="relative">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              {droppedCourses.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {droppedCourses.length}
                </span>
              )}
            </div>
            <span className="truncate max-w-full">ถอนแล้ว</span>
          </button>

          <button
            onClick={() => setGuideOpen(true)}
            className="min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 text-[10.5px] font-medium text-slate-500 hover:bg-slate-50 hover:text-mju-green transition-all cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="truncate max-w-full">คู่มือ</span>
          </button>
        </div>
      </nav>

      {/* ==================== TOAST NOTIFICATION ==================== */}
      <div className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fade-in flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs sm:text-sm font-medium backdrop-blur-md ${
              t.type === "success"
                ? "bg-mju-deep text-white border-emerald-500/30"
                : t.type === "warning"
                ? "bg-amber-600 text-white border-amber-400/40"
                : t.type === "error"
                ? "bg-rose-600 text-white border-rose-400/40"
                : "bg-slate-800 text-white border-slate-600"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current opacity-85" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
