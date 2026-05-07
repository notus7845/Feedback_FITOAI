import { google } from 'googleapis';

export interface SubmissionData {
  phone: string;
  tea: string;
  aroma: number;
  taste: number;
  sweetness: number;
  freshness: number;
  body: number;
  aftertaste: number;
  created_at: string;
}

function getAuth() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;

  if (!privateKey || !clientEmail) {
    throw new Error('Missing Google Sheets credentials in environment variables.');
  }

  return new google.auth.GoogleAuth({
    credentials: { client_email: clientEmail, private_key: privateKey },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

export async function appendRow(data: SubmissionData): Promise<void> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) throw new Error('Missing GOOGLE_SHEET_ID env variable.');

  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });

  const row = [
    data.phone,
    data.tea,
    data.aroma,
    data.taste,
    data.sweetness,
    data.freshness,
    data.body,
    data.aftertaste,
    data.created_at,
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Sheet1!A:I',
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [row] },
  });
}

// Check if the same phone number submitted within the last 24 hours
export async function hasRecentSubmission(phone: string): Promise<boolean> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) return false;

  try {
    const auth = getAuth();
    const sheets = google.sheets({ version: 'v4', auth });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Sheet1!A:I',
    });

    const rows = response.data.values ?? [];
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;

    return rows.some((row) => {
      if (!row[0] || !row[8]) return false;
      const submittedAt = new Date(row[8]).getTime();
      return row[0] === phone && submittedAt > cutoff;
    });
  } catch {
    // If check fails, allow submission through (fail-open for UX)
    return false;
  }
}
