import '../index.css'
export default function Header() {
  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top row */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center py-4">
          {/* Logo + Title */}
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-green-600">
                ระบบถอนรายวิชา
              </h1>
              <p className="text-gray-500 text-sm sm:text-base">
                Course Drop Management System
              </p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex gap-4 text-green-600 font-medium text-sm sm:text-base">
            <a href="#add-course" className="hover:underline">
              เพิ่มรายวิชา
            </a>
            <a href="#course-list" className="hover:underline">
              รายวิชาทั้งหมด
            </a>
            <a href="#dropped-courses" className="hover:underline">
              รายวิชาที่ถอน
            </a>
          </nav>

          {/* School info / badge */}
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <div className="text-gray-700 text-sm sm:text-base">
              <p>สาขาวิชาวิทยาการคอมพิวเตอร์</p>
              <p>มหาวิทยาลัยแม่โจ้</p>
            </div>
            <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
              U
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
