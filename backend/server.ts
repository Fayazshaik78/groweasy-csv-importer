import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// 🔑 Live API Key
const ai = new GoogleGenAI({ apiKey: 'AQ.Ab8RN6K7qd61xY6cs2tmCMWkOgyUMUYgiHLeh_spU3RbMgksdQ' });

app.post('/api/process-csv', async (req: any, res: any) => {
  try {
    const rawRecords = req.body.records;
    if (!rawRecords || rawRecords.length === 0) {
      return res.status(400).json({ error: "No records received." });
    }

    // 1. Pre-filter records directly in code to handle skips perfectly
    let validRecords: any[] = [];
    let skippedCount = 0;

    rawRecords.forEach((r: any) => {
      // Find keys containing variations of email/phone
      const emailKey = Object.keys(r).find(k => k.toLowerCase().includes('email'));
      const phoneKey = Object.keys(r).find(k => k.toLowerCase().includes('phone') || k.toLowerCase().includes('mobile') || k.toLowerCase().includes('contact'));
      
      const emailVal = emailKey ? String(r[emailKey]).trim() : '';
      const phoneVal = phoneKey ? String(r[phoneKey]).trim() : '';

      // Skip if BOTH are missing or empty strings
      if (!emailVal && !phoneVal) {
        skippedCount++;
      } else {
        validRecords.push(r);
      }
    });

    console.log(`🤖 Processing: ${validRecords.length} valid rows, ${skippedCount} skipped.`);

    if (validRecords.length === 0) {
      return res.json({
        successfully_parsed: [],
        total_imported: 0,
        total_skipped: skippedCount
      });
    }

    const promptText = `
      You are an expert CRM database engine. Map these rows safely to the schema: ${JSON.stringify(validRecords)}
      Map name columns to 'name', emails to 'email', numbers to 'mobile_without_country_code'.
      For crm_status, use one of: [GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE].
      Return JSON:
      {
        "successfully_parsed": [
          { "name": "...", "email": "...", "mobile_without_country_code": "...", "crm_status": "...", "crm_note": "..." }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptText,
      config: { responseMimeType: "application/json", temperature: 0.1 }
    });

    let cleanText = response.text || '{}';
    if (cleanText.includes('```json')) {
      cleanText = cleanText.split('```json')[1].split('```')[0].trim();
    } else if (cleanText.includes('```')) {
      cleanText = cleanText.split('```')[1].split('```')[0].trim();
    }

    const aiResult = JSON.parse(cleanText);
    
    return res.json({
      successfully_parsed: aiResult.successfully_parsed || [],
      total_imported: (aiResult.successfully_parsed || []).length,
      total_skipped: skippedCount
    });

  } catch (error: any) {
    console.error("❌ AI Error:", error.message);
    
    // Exact structural code fallback logic
    let validRecords: any[] = [];
    let skippedCount = 0;
    
    req.body.records.forEach((r: any) => {
      const emailKey = Object.keys(r).find(k => k.toLowerCase().includes('email'));
      const phoneKey = Object.keys(r).find(k => k.toLowerCase().includes('phone') || k.toLowerCase().includes('mobile'));
      if (!(r[emailKey || ''] || '').trim() && !(r[phoneKey || ''] || '').trim()) {
        skippedCount++;
      } else {
        validRecords.push(r);
      }
    });

    return res.json({
      successfully_parsed: validRecords.map((r: any) => ({
        name: r['Full Name'] || r['name'] || 'Parsed Lead',
        email: r['Contact Email'] || r['email'] || '—',
        mobile_without_country_code: r['Phone'] || r['mobile'] || '—',
        crm_status: r['Status'] || 'GOOD_LEAD_FOLLOW_UP',
        crm_note: r['Notes'] || 'Imported via system mapping'
      })),
      total_imported: validRecords.length,
      total_skipped: skippedCount
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 The AI-Powered backend is listening at http://localhost:${PORT}`);
});