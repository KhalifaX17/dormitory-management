import { google } from 'googleapis';

const spreadsheetId = process.env.GOOGLE_SHEET_ID;

function getAuthClient() {
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  let privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!email || !privateKey) {
    throw new Error('❌ ไม่พบข้อมูลสิทธิ์เข้าถึงในระบบไฟล์ .env.local');
  }

  if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
    privateKey = privateKey.slice(1, -1);
  }
  const formattedKey = privateKey.replace(/\\n/g, '\n');

  // ใช้มาตรฐานส่งค่ารูปแบบ Object มั่นใจได้ว่าไม่มีเส้นหยักสีแดงบนโปรแกรมแน่นอน
  return new google.auth.JWT({
    email: email,
    key: formattedKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

// ฟังก์ชันดึงข้อมูลเก่าจากชีตมาแสดงหน้าจอ
export async function getSheetRows(range: string) {
  try {
    const auth = getAuthClient();
    const sheets = google.sheets({ version: 'v4', auth });
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    return response.data.values || [];
  } catch (error: any) {
    console.error('Error in getSheetRows:', error);
    throw error;
  }
}

// ฟังก์ชันเพิ่มข้อมูลแถวใหม่ต่อท้าย
export async function appendSheetRow(range: string, values: any[]) {
  try {
    const auth = getAuthClient();
    const sheets = google.sheets({ version: 'v4', auth });
    
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [values],
      },
    });
  } catch (error: any) {
    console.error('Error in appendSheetRow:', error);
    throw error;
  }
}
export async function updateSheetRow(range: string, values: any[][]) {
  try {
    // ดึงตัวแปร auth และ sheets ดั้งเดิมที่มีอยู่ด้านบนของไฟล์นี้มาใช้งาน
    // (ดูชื่อตัวแปรของไฟล์เดิมแอดมินว่าด้านบนสุดใช้ชื่อตัวแปรว่าอะไร เช่น sheets หรือ googleSheets)
    // โค้ดด้านล่างนี้เป็นการสั่งเขียนทับพิกัดแบบตรงไปตรงมา:
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GOOGLE_SPREADSHEET_ID,
      range: range,
      valueInputOption: 'RAW',
      requestBody: {
        values: values,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error updating sheet row:', error);
    throw error;
  }
}
