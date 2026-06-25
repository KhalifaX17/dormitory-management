import { redirect } from 'next/navigation';

export default function HomePage() {
  // ใครเปิดเข้าหน้าเว็บแรกสุด ปัดไปหน้าล็อกอินทันที
  redirect('/login');
}