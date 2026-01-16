import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import sharp from 'sharp';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('screenshot') as File;

        if (!file) {
            return NextResponse.json({ error: 'No screenshot provided' }, { status: 400 });
        }

        // Convert File to Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Image = buffer.toString('base64');

        // Try models in order: 2.0 Flash Exp -> 1.5 Flash
        const modelNames = ["gemini-2.0-flash-exp", "gemini-1.5-flash"];
        let finalResult = null;
        let lastError = null;

        // Prompt with strict requirements
        const prompt = `
    Analyze this product page screenshot and extract details into a valid JSON object.
    
    Requirements:
    1. **Language**: Translate value of 'name', 'description' and 'category' into Traditional Chinese (繁體中文).
    2. **Price**: Extract the numeric price from the image. 
       - If there is a range (e.g. 0.97-1.50), use the LOWER bound.
       - BE CAREFUL with decimal points (e.g. 0.97).
       - Identify the currency if possible (¥ -> CNY, $ -> USD/TWD depending on context).
    3. **Currency**: Explicitly identify the currency code (CNY, TWD, USD, JPY, etc.). Default to CNY if it looks like Taobao/1688 and uses ¥.
    4. **Vendor**: Identify the e-commerce platform name from the screenshot (e.g., Shopee, Taobao, PChome, 1688).
    5. **Image Bounding Box**: Identify the [ymin, xmin, ymax, xmax] of the main product image (0-1000 scale).

    JSON Structure:
    {
      "name": "Product Name in TC",
      "description": "Short description in TC",
      "price": 0.97,
      "currency": "CNY",
      "vendorName": "Vendor Name",
      "category": "Suggested Category in TC",
      "box_2d": [ymin, xmin, ymax, xmax] 
    }
    
    Return ONLY the valid JSON object. Do not wrap in markdown.
    `;

        for (const modelName of modelNames) {
            try {
                console.log(`Trying model: ${modelName}`);
                const model = genAI.getGenerativeModel({ model: modelName });

                const result = await model.generateContent([
                    prompt,
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: file.type,
                        },
                    },
                ]);

                finalResult = result;
                break; // Success
            } catch (e: any) {
                console.warn(`Model ${modelName} failed:`, e.message);
                lastError = e;
            }
        }

        if (!finalResult) {
            throw new Error(`All models failed. Last error: ${lastError?.message}`);
        }

        const response = await finalResult.response;
        const text = response.text();
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();

        let data;
        try {
            data = JSON.parse(jsonStr);
        } catch (e) {
            console.error('Failed to parse Gemini response:', text);
            return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
        }

        // --- Post Processing ---

        // 1. Image Cropping
        let croppedImageBase64 = null;
        if (data.box_2d && Array.isArray(data.box_2d) && data.box_2d.length === 4) {
            try {
                const [ymin, xmin, ymax, xmax] = data.box_2d;

                // Get original dimensions
                const metadata = await sharp(buffer).metadata();
                const width = metadata.width || 0;
                const height = metadata.height || 0;

                if (width && height) {
                    // Convert 0-1000 scale to pixels and clamp
                    const extractLeft = Math.max(0, Math.floor((xmin / 1000) * width));
                    const extractTop = Math.max(0, Math.floor((ymin / 1000) * height));
                    const extractWidth = Math.min(width - extractLeft, Math.floor(((xmax - xmin) / 1000) * width));
                    const extractHeight = Math.min(height - extractTop, Math.floor(((ymax - ymin) / 1000) * height));

                    if (extractWidth > 0 && extractHeight > 0) {
                        const croppedBuffer = await sharp(buffer)
                            .extract({ left: extractLeft, top: extractTop, width: extractWidth, height: extractHeight })
                            .toBuffer();
                        croppedImageBase64 = `data:${file.type};base64,${croppedBuffer.toString('base64')}`;
                    }
                }
            } catch (cropError) {
                console.error('Cropping failed:', cropError);
                // Fallback: use original image if crop fails (or maybe don't return image to let user upload?)
                // We'll fallback to original for now
                croppedImageBase64 = `data:${file.type};base64,${base64Image}`;
            }
        } else {
            // No box found, return original
            croppedImageBase64 = `data:${file.type};base64,${base64Image}`;
        }

        // 2. Pricing Logic (Currency Conversion)
        const rawPrice = data.price || 0;
        const currency = data.currency ? data.currency.toUpperCase() : 'TWD';

        let multiplier = 1;
        if (currency === 'CNY' || currency === 'RMB') {
            multiplier = 5; // Approx rate + buffer
        } else if (currency === 'USD') {
            multiplier = 33;
        } else if (currency === 'JPY') {
            multiplier = 0.23;
        } else if (currency === 'KRW') {
            multiplier = 0.025;
        }


        const finalPrice = Math.ceil(rawPrice * multiplier);

        // User Defined Pricing Rules (2025-12-14)
        // Base = RMB * 5
        // Cost = Base * 2
        // Price = Base * 4
        // Competitor = Base * 3
        // Store = Base * 5
        const pricing = {
            price: finalPrice * 4,                  // 價格 (售價)
            costPrice: finalPrice * 2,              // 成本
            storePrice: finalPrice * 5,             // 店面價
            competitorPrice: finalPrice * 3         // 同行價
        };

        return NextResponse.json({
            ...data,
            ...pricing,
            imageUrl: croppedImageBase64, // The cropped (or original) image data URI
            images: croppedImageBase64 ? [croppedImageBase64] : [] // Format for frontend
        });

    } catch (error: any) {
        console.error('AI Analysis Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
