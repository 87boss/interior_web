import { NextRequest, NextResponse } from 'next/server';
import { getBrowser } from '@/lib/puppeteer';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');

export async function POST(req: NextRequest) {
  try {
    const { productName, vendorName } = await req.json();

    if (!productName) {
      return NextResponse.json({ error: 'Product Name is required' }, { status: 400 });
    }

    const query = `${productName} ${vendorName || ''}`.trim();
    
    console.log(`[AI Scrape] Launching browser for query: ${query}`);
    
    // Launch Puppeteer (Helper handles local vs Vercel logic)
    const browser = await getBrowser();
    
    const page = await browser.newPage();
    
    // 1. Search Google
    // Use a different user agent to avoid bot detection
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    await page.goto(`https://www.google.com/search?q=${encodeURIComponent(query)}`, { waitUntil: 'domcontentloaded' });
    
    // Get first result link
    // Try multiple selectors
    const firstLink = await page.evaluate(() => {
        // Main organic result
        const anchor = document.querySelector('#search .g a') || document.querySelector('.g a');
        return anchor ? anchor.getAttribute('href') : null;
    });

    if (!firstLink) {
        await browser.close();
        console.log('[AI Scrape] No search results found');
        return NextResponse.json({ error: 'No search results found' }, { status: 404 });
    }

    console.log(`[AI Scrape] Found link: ${firstLink}`);

    // 2. Go to the product page
    await page.goto(firstLink, { waitUntil: 'networkidle2', timeout: 30000 });

    // 3. Get Page Content
    const pageContent = await page.evaluate(() => {
        // Remove scripts, styles, iframes, etc.
        const unwanted = document.querySelectorAll('script, style, iframe, noscript, svg, footer, nav');
        unwanted.forEach(el => el.remove());
        
        // Get text content, trim whitespace
        let text = document.body.innerText;
        text = text.replace(/\s+/g, ' ').trim().slice(0, 15000); // Limit to 15k chars
        
        // Try to find image
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
        const twitterImage = document.querySelector('meta[name="twitter:image"]')?.getAttribute('content');
        
        // Find largest image in body if no meta image
        let bestImgSrc = '';
        if (!ogImage && !twitterImage) {
            const images = Array.from(document.querySelectorAll('img'));
            let maxArea = 0;
            images.forEach(img => {
                const area = img.width * img.height;
                if (area > maxArea && img.src.startsWith('http')) {
                    maxArea = area;
                    bestImgSrc = img.src;
                }
            });
        }
        
        return {
            text,
            possibleImage: ogImage || twitterImage || bestImgSrc
        };
    });

    await browser.close();

    // 4. Call Gemini to extract details
    // User requested "Gemini 3" (likely referring to 2.0 Flash Exp or just the latest)
    // We will try gemini-2.0-flash-exp first, then fallback to 1.5-flash
    let model;
    try {
        model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    } catch (e) {
        console.log("Gemini 2.0 init failed, falling back");
        model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }
    
    const prompt = `
    You are a product data extractor. 
    Extract the following product details from the text below for the product "${productName}".
    - Name (name): The exact product name.
    - Description (description): A brief summary.
    - Price (price): The price as a number (integer). If range, take the lowest. Remove currency symbols.
    - Image URL (imageUrl): Use the provided "Possible Image URL" if it seems correct for the product, otherwise try to find a better one in the text if explicitly mentioned as a URL.
    
    Text content from webpage:
    ${pageContent.text}
    
    Possible Image URL found: ${pageContent.possibleImage}
    
    Return ONLY a valid JSON object. Do not wrap in markdown code blocks.
    Example: { "name": "Product", "description": "...", "price": 100, "imageUrl": "..." }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up markdown code blocks if any
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let data;
    try {
        data = JSON.parse(jsonStr);
    } catch (e) {
        console.error('Failed to parse Gemini response:', text);
        return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    return NextResponse.json({
        ...data,
        vendorUrl: firstLink
    });

  } catch (error: any) {
    console.error('AI Scrape Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
