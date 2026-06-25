import { NextResponse } from 'next/server';
// นำเข้าเฉพาะฟังก์ชันดั้งเดิมที่ระบบเดิมของแอดมินเคยเรียกใช้ได้ปกติ
import { getSheetRows, appendSheetRow } from '../../../lib/googleSheets';

// ==========================================
// 1. GET: ดึงข้อมูลห้องพักมาแสดงผลตามปกติ
// ==========================================
export async function GET() {
  try {
    const rows = await getSheetRows('room_types');
    
    if (!rows || rows.length <= 1) {
      return NextResponse.json({ data: [] });
    }

    const headers = rows[0].map((h: string) => h.toString().trim());
    const dataRows = rows.slice(1);

    const formattedData = dataRows
      .map((row) => {
        const obj: any = {};
        headers.forEach((header: string, index: number) => {
          obj[header] = row[index] !== undefined ? row[index].toString().trim() : '';
        });
        return obj;
      })
      // กรองแถวว่างออกเบื้องต้น เพื่อให้การ์ดแสดงผลเฉพาะห้องที่มีอยู่จริง
      .filter((item: any) => item.id && item.id !== '' && item.name && item.name !== '');

    return NextResponse.json({ data: formattedData });
  } catch (error: any) {
    console.error('GET API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ==========================================
// 2. POST: บันทึกเพิ่มข้อมูลห้องพักใหม่ (ต่อท้ายแถวเดิม)
// ==========================================
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, rent_price, tenant_name, tenant_phone } = body;

    if (!name || !rent_price) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลเลขห้องและราคาให้ครบถ้วน' }, { status: 400 });
    }

    const id = `rt_${Date.now().toString().slice(-6)}`;
    
    const newRow = [
      id, 
      name, 
      rent_price.toString(), 
      tenant_name || '-', 
      tenant_phone || '-'
    ];

    // เรียกคำสั่ง append ตัวเดิมที่เคยทำงานได้ฉลุย
    await appendSheetRow('room_types!A:E', newRow);
    
    return NextResponse.json({ message: 'บันทึกข้อมูลเรียบร้อยแล้ว', data: newRow });
  } catch (error: any) {
    console.error('POST API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// ==========================================
// 3. DELETE: บล็อกไว้ชั่วคราว เพื่อคืนค่าระบบเดิม
// ==========================================
export async function DELETE(request: Request) {
  return NextResponse.json({ message: 'ระบบลบกำลังรออัปเดตอย่างปลอดภัย' });
}

// ==========================================
// 4. PUT: บล็อกไว้ชั่วคราว เพื่อคืนค่าระบบเดิม
// ==========================================
export async function PUT(request: Request) {
  return NextResponse.json({ message: 'ระบบแก้ไขกำลังรออัปเดตอย่างปลอดภัย' });
}