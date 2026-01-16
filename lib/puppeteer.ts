import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// Interface for Browser options
interface BrowserOptions {
  headless: boolean | "shell";
  args: string[];
  executablePath: string;
  defaultViewport: { width: number; height: number };
}

export async function getBrowser() {
  let options: any = {
    args: [...chromium.args, '--hide-scrollbars', '--disable-web-security'],
    defaultViewport: { width: 1280, height: 720 },
    headless: true,
  };

  if (process.env.AWS_LAMBDA_FUNCTION_VERSION || process.env.VERCEL || process.env.NODE_ENV === 'production') {
    // Production / Vercel Environment
    // chromium.executablePath returns a Promise in some versions, but @sparticuz/chromium is usually a path string or promise
    // We need to await it just in case
    options.executablePath = await chromium.executablePath();
  } else {
    // Local Development
    // Use local Chrome or Puppeteer's bundled Chromium
    // Since we have 'puppeteer' installed as a dev dependency (or dependency), we can try to find its path
    // OR we can rely on the user having Chrome installed.
    // Better: use 'puppeteer' package for local dev if available.
    
    try {
        const pptr = require('puppeteer');
        return await pptr.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    } catch (e) {
        // Fallback if puppeteer package not found or fails
        console.warn("Local puppeteer launch failed, trying to find local chrome...", e);
        
        // Try to guess local chrome path (Windows/Mac)
        const platform = process.platform;
        if (platform === 'win32') {
            options.executablePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
        } else if (platform === 'darwin') {
            options.executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
        } else {
             options.executablePath = '/usr/bin/google-chrome';
        }
    }
  }

  return await puppeteer.launch(options);
}
