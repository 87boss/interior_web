import { NextRequest, NextResponse } from 'next/server';
import { encrypt, generateTradeSha } from '@/lib/newebpay';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const { userId, itemName, totalAmount, orderId, email, paymentMethod } = await request.json();

        // Use environment variables for credentials
        // Fallback to test credentials provided by user
        const MerchantID = process.env.NEWEBPAY_MERCHANT_ID || 'MS357603143';
        const HashKey = process.env.NEWEBPAY_HASH_KEY || 'rnrZf22S2f2mC0H4YLrrbQWnpEPfWag0';
        const HashIV = process.env.NEWEBPAY_HASH_IV || 'CKOsRGkEwK2rXY7P';

        // Fix: Force Test URL if using Test Merchant ID
        const isTestAccount = MerchantID === 'MS357603143';
        const API_URL = isTestAccount
            ? 'https://ccore.newebpay.com/MPG/mpg_gateway'
            : (process.env.NEWEBPAY_API_URL || 'https://ccore.newebpay.com/MPG/mpg_gateway');

        const timestamp = Math.floor(Date.now() / 1000);
        let MerchantOrderNo;

        if (orderId) {
            // Updated existing order with new transaction ID to allow retry
            MerchantOrderNo = `ORD${orderId.slice(-6)}${timestamp.toString().slice(-4)}`;
            await prisma.order.update({
                where: { id: orderId },
                data: {
                    merchantTradeNo: MerchantOrderNo,
                    paymentType: 'NEWEBPAY',
                }
            });
        } else {
            // Create new
            MerchantOrderNo = `VIP${timestamp}`;
            await prisma.order.create({
                data: {
                    userId,
                    totalAmount,
                    merchantTradeNo: MerchantOrderNo,
                    status: 'PENDING',
                    paymentType: 'NEWEBPAY',
                }
            });
        }

        // Determine Host URL
        const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
        const host = process.env.HOST_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `http://localhost:3000`);

        const tradeInfo = {
            MerchantID,
            RespondType: 'JSON',
            TimeStamp: timestamp,
            Version: '2.0',
            MerchantOrderNo,
            Amt: totalAmount,
            ItemDesc: itemName,
            Email: email || '', // Optional
            LoginType: 0, // 0: No login required
            ReturnURL: `${host}/api/newebpay/callback?from=return`, // Client redirect
            // NotifyURL: NewebPay rejects localhost or non-standard ports (only 80/443). 
            // We omit it for local testing to avoid "NotifyUrl網址設定錯誤".
            NotifyURL: host.includes('localhost') ? '' : `${host}/api/newebpay/callback?from=notify`,
            ClientBackURL: `${host}/orders`, // Back to store

            // LINE Pay UX Optimization (Per White Paper)
            ImageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?auto=format&fit=crop&q=80&w=300', // Payment/Shop Image

            // Enable Payment Methods
            // Enable Payment Methods
            CREDIT: paymentMethod === 'NEWEBPAY_CREDIT' ? 1 : 0,
            WEBATM: 0,
            VACC: 0, // ATM Transfer
            LINEPAY: paymentMethod === 'NEWEBPAY_LINE' ? 1 : 0, // Enable LinePay
            ANDROIDPAY: 0,
            SAMSUNGPAY: 0,
            APPLEPAY: paymentMethod === 'NEWEBPAY_APPLE' ? 1 : 0,
        };

        const TradeInfo = encrypt(tradeInfo, HashKey, HashIV);
        const TradeSha = generateTradeSha(TradeInfo, HashKey, HashIV);

        const formHtml = `
      <form id="_form_newebpay" action="${API_URL}" method="post">
        <input type="hidden" name="MerchantID" value="${MerchantID}" />
        <input type="hidden" name="TradeInfo" value="${TradeInfo}" />
        <input type="hidden" name="TradeSha" value="${TradeSha}" />
        <input type="hidden" name="Version" value="2.0" />
      </form>
      <script>document.getElementById("_form_newebpay").submit();</script>
    `;

        return new NextResponse(formHtml, {
            headers: { 'Content-Type': 'text/html' },
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
