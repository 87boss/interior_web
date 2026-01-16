import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as cheerio from 'cheerio';
import { getBrowser } from '@/lib/puppeteer';

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    let html = '';
    
    // Strategy: Try Fetch first (faster), if it fails or returns login page, try Puppeteer (slower but robust)
    // For 1688/Taobao, we skip fetch and go straight to Puppeteer if available.
    const isHardToScrape = url.includes('1688.com') || url.includes('taobao.com') || url.includes('tmall.com');

    if (!isHardToScrape) {
      try {
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          },
        });
        if (response.ok) {
          html = await response.text();
        }
      } catch (e) {
        console.log('Fetch failed, trying puppeteer...');
      }
    }

    // Fallback to Puppeteer if fetch failed or it's a hard site
    if (!html || isHardToScrape) {
        console.log('Launching Puppeteer for:', url);
        try {
            const browser = await getBrowser();
            const page = await browser.newPage();
            
            // Set extra headers to look real
            await page.setExtraHTTPHeaders({
                'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            });
            
            await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
            
            // 1688 specific: sometimes there's a sliding captcha or login modal.
            await new Promise(r => setTimeout(r, 2000));
            
            html = await page.content();
            await browser.close();
        } catch (e: any) {
            console.error('Puppeteer error:', e);
            if (!html) {
                 return NextResponse.json({ error: 'Puppeteer failed: ' + e.message }, { status: 500 });
            }
        }
    }

    if (!html) {
        return NextResponse.json({ error: 'Failed to fetch page content.' }, { status: 500 });
    }

    // AI Processing
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || '');
    // gemini-1.5-flash is the currently recommended model
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    // Clean HTML to reduce tokens (remove scripts, styles, svgs)
    const $ = cheerio.load(html);
    $('script').remove();
    $('style').remove();
    $('svg').remove();
    $('nav').remove();
    $('footer').remove();
    const cleanText = $('body').text().replace(/\s+/g, ' ').substring(0, 20000); // Limit context

    const prompt = `
    Analyze the following product page text and extract product details into a JSON format.
    
    Target URL: ${url}
    
    Text Content:
    ${cleanText}

    Return ONLY a valid JSON object with the following fields (if not found, use null or empty string):
    {
      "name": "Product Name",
      "description": "Short product description (max 200 chars)",
      "price": "Price as a number (remove currency symbols)",
      "imageUrl": "The most likely main product image URL (absolute URL)"
    }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Extract JSON from markdown code block if present
    const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/) || responseText.match(/\{[\s\S]*\}/);
    let data: any = {};
    
    if (jsonMatch) {
        try {
            data = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        } catch (e) {
            console.error('Failed to parse AI JSON:', e);
        }
    }

    // If AI failed to find image, try cheerio fallback
    if (!data.imageUrl) {
         data.imageUrl = $('meta[property="og:image"]').attr('content') || 
                         $('meta[name="twitter:image"]').attr('content') || 
                         $('link[rel="image_src"]').attr('href');
    }

    // Process Image to Base64 (Same logic as before)
    if (data.imageUrl) {
        try {
            // Fix relative URLs
            if (data.imageUrl.startsWith('//')) data.imageUrl = 'https:' + data.imageUrl;
            else if (data.imageUrl.startsWith('/')) data.imageUrl = new URL(data.imageUrl, url).toString();

            const imageRes = await fetch(data.imageUrl);
            if (imageRes.ok) {
                const arrayBuffer = await imageRes.arrayBuffer();
                const buffer = Buffer.from(arrayBuffer);
                const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
                data.imageUrl = `data:${contentType};base64,${buffer.toString('base64')}`;
            }
        } catch (e) {
            console.error('Image fetch error:', e);
        }
    }

    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Scrape error:', error);
    return NextResponse.json({ error: 'Failed to scrape data: ' + error.message }, { status: 500 });
  }
}
