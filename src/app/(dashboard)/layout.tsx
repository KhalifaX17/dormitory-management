import React from 'react';

// ไฟล์ Layout หลักสำหรับหน้าเว็บหลัง Login (เช่น แสดง Sidebar)
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* ฝั่งซ้าย: เมนูด้านข้าง (เดี๋ยวเราจะมาทำแถบสีส้มกันที่นี่) */}
      <aside className="w-64 bg-white border-r border-gray-200 p-4 shrink-0 hidden md:block">
        <div className="font-bold text-xl text-[#F97316] mb-6">Dorm Management</div>
        <nav className="space-y-1">
          <div className="px-3 py-2 text-sm font-medium rounded-lg bg-orange-50 text-[#F97316]">
            จัดการประเภทห้องพัก
          </div>
        </nav>
      </aside>

      {/* ฝั่งขวา: เนื้อหาของหน้าเว็บ (จะดึงหน้า page.tsx แต่ละหน้ามาแสดง) */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}