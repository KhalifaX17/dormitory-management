'use client';

import { useState, useEffect } from 'react';

export default function RoomTypesPage() {
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [rentPrice, setRentPrice] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 🌟 เพิ่ม State สำหรับคุมโหมดแก้ไข
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState('');

  // 1. ฟังก์ชันดึงข้อมูลจาก Google Sheets
  const fetchRoomTypes = async () => {
    try {
      const res = await fetch('/api/room-types');
      if (!res.ok) return;
      const result = await res.json();
      if (result && Array.isArray(result.data)) {
        setRoomTypes(result.data);
      } else {
        setRoomTypes([]);
      }
    } catch (error) {
      console.error('Failed to fetch:', error);
      setRoomTypes([]);
    }
  };

  useEffect(() => {
    fetchRoomTypes();
  }, []);

  // 🌟 2. ฟังก์ชันกดปุ่มแก้ไข ✏️ บนการ์ด (ดึงข้อมูลมาใส่ Form บน Modal)
  const handleEditClick = (room: any) => {
    setEditId(room.id || '');
    setName(room.name || '');
    setRentPrice(room.rent_price || '');
    setTenantName(room.tenant_name === '-' ? '' : room.tenant_name || '');
    setTenantPhone(room.tenant_phone === '-' ? '' : room.tenant_phone || '');
    setIsEditMode(true);   // เปิดโหมดแก้ไข
    setIsModalOpen(true);  // เปิดหน้าต่าง Popup
  };

  // 🌟 3. ฟังก์ชันเปิด Modal สำหรับเพิ่มห้องใหม่ (ล้างข้อมูลเก่าออกก่อน)
  const handleOpenAddModal = () => {
    setEditId('');
    setName('');
    setRentPrice('');
    setTenantName('');
    setTenantPhone('');
    setIsEditMode(false);  // ปิดโหมดแก้ไข -> สลับเป็นโหมดเพิ่มข้อมูลใหม่
    setIsModalOpen(true);
  };

  // 4. ฟังก์ชันบันทึกข้อมูล (รองรับทั้งเซฟอันใหม่ และเซฟอัปเดตอันเก่า)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rentPrice) {
      alert('กรุณากรอกข้อมูลเลขห้องและราคาให้ครบถ้วน');
      return;
    }

    setLoading(true);
    try {
      // ตรวจสอบว่าถ้าอยู่ในโหมดแก้ไข ให้ส่งไปอัปเดต (PUT) ถ้าไม่ใช่ให้ส่งไปเพิ่ม (POST)
      const method = isEditMode ? 'PUT' : 'POST';
      
      const res = await fetch('/api/room-types', {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: editId, // จะมีค่าเมื่ออยู่ในโหมดแก้ไขเท่านั้น
          name, 
          rent_price: rentPrice,
          tenant_name: tenantName || '-',
          tenant_phone: tenantPhone || '-' 
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'เกิดข้อผิดพลาด');

      alert(isEditMode ? '✏️ อัปเดตข้อมูลห้องพักสำเร็จ!' : '🎉 บันทึกข้อมูลห้องใหม่สำเร็จ!');
      
      // ล้างค่าฟอร์มและปิดป๊อปอัพ
      setIsModalOpen(false);
      fetchRoomTypes(); // โหลดข้อมูลเซ็ตใหม่มาแสดงผลทันที
    } catch (err: any) {
      alert(`บันทึกไม่สำเร็จ: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 5. ฟังก์ชันลบข้อมูล
  const handleDelete = async (roomId: string, roomName: string) => {
    if (!roomId) {
      alert('ไม่สามารถลบได้ เนื่องจากไม่พบ ID ของการ์ดใบนี้');
      return;
    }

    if (confirm(`❌ คุณแน่ใจใช่ไหมว่าจะลบ "ห้อง ${roomName}" ออกจากระบบ?`)) {
      try {
        const res = await fetch(`/api/room-types?id=${roomId}`, {
          method: 'DELETE',
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'เกิดข้อผิดพลาดในการสั่งลบ');

        alert('🗑️ ลบข้อมูลออกจาก Google Sheets เรียบร้อย!');
        fetchRoomTypes();
      } catch (err: any) {
        alert(`ลบไม่สำเร็จ: ${err.message}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 p-6 md:p-10 text-slate-100 font-sans">
      
      {/* Header โซนบน */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 pb-6 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <span className="text-blue-500">🏢</span> ระบบจัดการห้องพัก & ผู้เช่า
          </h1>
          <p className="text-sm text-slate-400 mt-1">หน้าจอรูปแบบ Card UI สีน้ำเงิน Sapphire โมเดิร์น</p>
        </div>
        
        {/* เปลี่ยนมาเรียกฟังก์ชันเปิด Modal โหมดเพิ่มห้องใหม่ */}
        <button
          onClick={handleOpenAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-xl transition duration-200 shadow-lg shadow-blue-600/20 flex items-center gap-2"
        >
          <span>➕</span> เพิ่มห้องพัก / ผู้เช่าใหม่
        </button>
      </header>

      {/* โซนการ์ด Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            รายการห้องพักทั้งหมด
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-blue-950 text-blue-400 rounded-full border border-blue-900/50">
            {roomTypes.length} ห้องพัก
          </span>
        </div>

        {roomTypes.length === 0 ? (
          <div className="bg-slate-800/30 border border-dashed border-slate-700 p-16 text-center rounded-2xl text-slate-500 text-sm">
            🔄 ไม่พบข้อมูล หรือข้อมูลกำลังถูกดึงมาจาก Google Sheets...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {roomTypes.map((room: any, idx: number) => {
              const idValue = room.id || '';
              const nameValue = room.name || 'ไม่ระบุ';
              const priceValue = room.rent_price || '0';
              const tName = room.tenant_name || '-';
              const tPhone = room.tenant_phone || '-';

              return (
                <div key={idx} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-lg hover:border-blue-500/50 hover:shadow-blue-500/10 transition duration-300 flex flex-col justify-between">
                  
                  <div className="bg-gradient-to-r from-blue-950 to-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700/60">
                    <span className="text-blue-400 text-sm font-black font-mono">ห้อง {nameValue}</span>
                    <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded font-mono">ID: {idValue.slice(-4)}</span>
                  </div>

                  <div className="p-4 space-y-3.5 flex-grow">
                    <div>
                      <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">ราคาค่าเช่า</div>
                      <div className="text-xl font-black text-white mt-0.5">
                        {isNaN(Number(priceValue)) ? priceValue : Number(priceValue).toLocaleString()} 
                        <span className="text-xs font-normal text-slate-400 ml-1">บาท/เดือน</span>
                      </div>
                    </div>

                    <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-700/40 space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">👤</span>
                        <span className="text-slate-400">ผู้เช่า:</span> 
                        <span className="font-semibold text-slate-200 truncate">{tName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">📞</span>
                        <span className="text-slate-400">เบอร์:</span> 
                        <span className="font-mono text-blue-300">{tPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* ท้ายการ์ด ปุ่มกด ✏️ และ 🗑️ */}
                  <div className="bg-slate-900/40 px-4 py-2.5 border-t border-slate-700/40 flex justify-between items-center text-xs">
                    <span className="text-emerald-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ปกติ
                    </span>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEditClick(room)} // 🌟 เรียกฟังก์ชันเปิดโหมดแก้ไขข้อมูล
                        className="p-1.5 text-slate-400 hover:text-blue-400 transition" 
                        title="แก้ไขข้อมูล"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleDelete(idValue, nameValue)} 
                        className="p-1.5 text-slate-400 hover:text-red-400 transition" 
                        title="ลบห้องนี้"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Popup Modal ตัวเก่งของพวกเรา */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            
            <div className="bg-blue-950 px-6 py-4 flex items-center justify-between border-b border-slate-700">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>{isEditMode ? '✏️' : '✨'}</span> 
                {isEditMode ? `แก้ไขข้อมูล: ห้อง ${name}` : 'เพิ่มห้องพัก & ลงทะเบียนผู้เช่า'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-xl font-bold transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">เลขห้องพัก / ชื่อประเภทห้อง *</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-slate-900 border border-slate-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-sm" 
                  placeholder="เช่น 211, 212"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">ราคาค่าเช่า (บาท/เดือน) *</label>
                <input 
                  type="number" 
                  required
                  className="w-full bg-slate-900 border border-slate-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-sm" 
                  placeholder="เช่น 2500"
                  value={rentPrice}
                  onChange={(e) => setRentPrice(e.target.value)}
                />
              </div>

              <div className="border-t border-slate-700 my-2 pt-2"></div>

              <div>
                <label className="block text-xs font-semibold text-blue-400 mb-1 uppercase tracking-wider">👤 ชื่อผู้เข้าเช่าพัก</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-900 border border-slate-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-sm" 
                  placeholder="กรอกชื่อคนเช่า"
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-blue-400 mb-1 uppercase tracking-wider">📞 เบอร์โทรศัพท์ติดต่อ</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-900 border border-slate-700 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-sm" 
                  placeholder="เช่น 08X-XXX-XXXX"
                  value={tenantPhone}
                  onChange={(e) => setTenantPhone(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-700 mt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/3 bg-slate-700 hover:bg-slate-600 text-slate-200 p-3 rounded-xl font-bold transition text-sm"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-bold transition shadow-lg shadow-blue-600/25 text-sm"
                >
                  {loading ? 'กำลังบันทึก...' : isEditMode ? '💾 อัปเดตข้อมูล' : '🚀 บันทึกลงระบบ'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}