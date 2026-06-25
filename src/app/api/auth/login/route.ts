import { NextResponse } from 'next/server';
import { getSheetRows } from '../../../../lib/googleSheets';

export async function GET() {
  try {
    // วิ่งไปดึงข้อมูลจากแท็บ room_types ใน Google Sheets
    const rows = await getSheetRows('room_types');
    
    // ตัดแถวที่ 1 (Header) ออก เอาเฉพาะแถวข้อมูลจริงมาทำเป็น Object
    if (rows.length <= 1) {
      return NextResponse.json({ data: [] });
    }

    const headers = rows[0];
    const dataRows = rows.slice(1);

    const formattedData = dataRows.map((row) => {
      const obj: any = {};
      headers.forEach((header: string, index: number) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });

    return NextResponse.json({ data: formattedData });
  } catch (error: any) {
    console.error('API Room-Types GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 2. ท่อสำหรับรับข้อมูลจากหน้าบ้าน (POST) แล้วยิงเข้า Google Sheets
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, rent_price } = body;

    if (!name || !rent_price) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลให้ครบถ้วน' }, { status: 400 });
    }

    // สร้าง ID จำลองขึ้นมา เช่น rt_1719364... 
    const id = `rt_${Date.now().toString().slice(-6)}`;

    // เรียงลำดับข้อมูลให้ตรงกับหัวตารางใน Google Sheets: id, name, rent_price
    const newRow = [id, name, rent_price];

    // เรียกฟังก์ชันใน lib ส่งข้อมูลไปต่อท้ายแผ่นงานในแท็บ room_types
    await appendSheetRow('room_types', newRow);

    return NextResponse.json({ message: 'บันทึกข้อมูลสำเร็จ', data: newRow });
  } catch (error: any) {
    console.error('API Room-Types POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}