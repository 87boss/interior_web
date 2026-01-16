
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('screenshot') as File;

        if (!file) {
            return NextResponse.json({ error: 'No screenshot provided' }, { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Image = buffer.toString('base64');
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        const prompt = `
        Analyze this image and identify product options/variations (e.g., colors, sizes, models, styles).
        Extract them into a list.
        
        If you see a price associated with each option, extract it.
        If you see a stock quantity (or "left in stock"), extract it.
        
        Return a valid JSON object with this structure:
        {
          "variationName": "The name of the variation category (e.g. Color, Size, Model)",
          "options": [
            { "name": "Option Name 1", "price": nullOrNumber, "stock": nullOrNumber },
            { "name": "Option Name 2", "price": nullOrNumber, "stock": nullOrNumber }
          ]
        }
        
        Limit to at most 20 options.
        Translate ALL text (variation names, option names) to Traditional Chinese (繁體中文).
        If the input is already in Chinese, ensure it is Traditional Chinese.
        `;

        const result = await model.generateContent([
            prompt,
            { inlineData: { data: base64Image, mimeType: file.type } }
        ]);

        const response = await result.response;
        const text = response.text();
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

        try {
            const data = JSON.parse(jsonStr);
            return NextResponse.json(data);
        } catch (e) {
            console.error("JSON Parse Error", text);
            return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
        }

    } catch (error: any) {
        console.error('AI Analysis Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
