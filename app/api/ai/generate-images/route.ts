import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize inside handler to avoid build-time errors if key is missing
// const openai = new OpenAI({ ... });

export async function POST(req: NextRequest) {
    try {
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });

        const { image } = await req.json();

        if (!image) {
            return NextResponse.json({ error: 'No image provided' }, { status: 400 });
        }

        let imageBase64 = image;

        // If image is a URL, fetch it
        if (image.startsWith('http')) {
            const imgRes = await fetch(image);
            if (!imgRes.ok) throw new Error(`Failed to fetch image from URL: ${imgRes.statusText}`);
            const arrayBuffer = await imgRes.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
            imageBase64 = `data:${contentType};base64,${buffer.toString('base64')}`;
        }

        if (!imageBase64 || !imageBase64.includes('base64,')) {
            return NextResponse.json({ error: 'Invalid image format' }, { status: 400 });
        }

        // ==========================================
        // 1. ANALYSIS STEP (GPT-4o Vision)
        // ==========================================
        let analysis = { productName: "Product", isMultiple: false, description: "High quality product" };

        try {
            const completion = await openai.chat.completions.create({
                model: "gpt-4o",
                messages: [
                    {
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: `Analyze this product image deeply.
                                1. Identify the main product.
                                2. Describe the visual style, material, color, and key features.
                                3. STRICTLY IGNORE any text, watermarks, Chinese characters, or overlays on the image. Describe ONLY the physical product itself.
                                
                                Return a valid JSON object only, without markdown formatting:
                                {
                                    "productName": "short descriptive name",
                                    "isMultiple": boolean,
                                    "description": "highly detailed visual description for image generation, explicitly mentioning 'no text, no watermarks'"
                                }`
                            },
                            {
                                type: "image_url",
                                image_url: {
                                    url: imageBase64
                                }
                            }
                        ]
                    }
                ],
                max_tokens: 300,
                response_format: { type: "json_object" }
            });

            const content = completion.choices[0].message.content;
            if (content) {
                analysis = JSON.parse(content);
            }
        } catch (error: any) {
            console.error("Analysis failed:", error);
            // Fallback is tricky, but let's try to proceed or error out
            return NextResponse.json({
                error: "圖片分析失敗 (GPT-4o)。請確認圖片是否清晰。",
                details: error.message
            }, { status: 422 });
        }

        // ==========================================
        // 2. PROMPT CONSTRUCTION
        // ==========================================
        // Rules: Reference original product, Remove text/watermarks, Different angle.

        let imagePrompt = "";
        const baseStyle = "Professional studio product photography, clean white background, soft studio lighting, 4k resolution.";
        const negativePrompt = "NO text, NO watermarks, NO chinese characters, NO overlays, NO labels.";

        if (analysis.isMultiple) {
            imagePrompt = `${baseStyle} A single ${analysis.productName}. ${analysis.description}. Focus on one single item from the collection. Show it from a creative, dynamic angle (e.g. 45-degree side view). Isolate the subject. ${negativePrompt} consistency with original product style.`;
        } else {
            imagePrompt = `${baseStyle} ${analysis.productName}. ${analysis.description}. Show it from a creative different angle (e.g. 45-degree side view or top-down). ${negativePrompt} Maintain strict consistency with the product description.`;
        }
        console.log("Generative Prompt:", imagePrompt);

        // ==========================================
        // 3. GENERATION STEP (OpenAI DALL-E 3)
        // ==========================================
        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json({ error: "Missing OpenAI API Key" }, { status: 500 });
        }

        // Use DALL-E 3 for better prompt adherence (handling "no text" and complex descriptions)
        const response = await openai.images.generate({
            model: "dall-e-3",
            prompt: imagePrompt,
            n: 1,
            size: "1024x1024",
        });

        const generatedImageUrls = response.data?.map(img => img.url).filter(url => url !== undefined) as string[] || [];

        return NextResponse.json({
            images: generatedImageUrls,
            prompt: imagePrompt,
            analysis: analysis
        });

    } catch (error: any) {
        console.error('Image Generation Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
