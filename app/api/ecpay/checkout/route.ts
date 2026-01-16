
import { NextRequest, NextResponse } from 'next/server';
import { generateCheckMacValue } from '@/lib/ecpay';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const { userId, itemName, totalAmount, orderId, email } = await request.json();

        // ECPay Test Credentials
        const MerchantID = process.env.ECPAY_MERCHANT_ID || '2000132';
        const HashKey = process.env.ECPAY_HASH_KEY || '5294y06JbISpM5x9';
        const HashIV = process.env.ECPAY_HASH_IV || 'v77hoKGq4kWxNNIS';
        const API_URL = process.env.ECPAY_API_URL || 'https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5';

        // Determine Host URL
        const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
        const host = process.env.HOST_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `http://localhost:3000`);

        const timestamp = new Date().toLocaleString('zh-TW', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit',
            hour12: false, timeZone: 'Asia/Taipei'
        }).replace(/\//g, '/').replace(/ /g, ' '); // Format: YYYY/MM/DD HH:mm:ss

        let MerchantTradeNo;
        const TradeDate = timestamp;

        if (orderId) {
            // Unique Trade No is required for every request, add randomness if retrying
            MerchantTradeNo = `EC${orderId.slice(-6)}${Date.now().toString().slice(-6)}`;
            await prisma.order.update({
                where: { id: orderId },
                data: {
                    merchantTradeNo: MerchantTradeNo,
                    paymentType: 'ECPAY',
                }
            });
        } else {
            MerchantTradeNo = `EC${Date.now()}`;
            await prisma.order.create({
                data: {
                    userId,
                    totalAmount,
                    merchantTradeNo: MerchantTradeNo,
                    status: 'PENDING',
                    paymentType: 'ECPAY',
                }
            });
        }

        const params: Record<string, string> = {
            MerchantID,
            MerchantTradeNo,
            MerchantTradeDate: TradeDate,
            PaymentType: 'aio', // All In One
            TotalAmount: totalAmount.toString(),
            TradeDesc: 'Shoppy Store Order',
            ItemName: itemName.substring(0, 50), // Limit length
            ReturnURL: `${host}/api/ecpay/callback`, // Server Callback
            ChoosePayment: 'ALL', // Credit, ATM, etc.
            EncryptType: '1',
            ClientBackURL: `${host}/orders`, // Go back button
            OrderResultURL: `${host}/api/ecpay/callback?client_redirect=true`, // Redirect back after payment (POST)
            NeedExtraPaidInfo: 'Y',
        };

        const CheckMacValue = generateCheckMacValue(params, HashKey, HashIV);
        params.CheckMacValue = CheckMacValue;

        const inputs = Object.entries(params).map(([key, value]) =>
            `<input type="hidden" name="${key}" value="${value}" />`
        ).join('');

        const formHtml = `
            <form id="_form_ecpay" action="${API_URL}" method="post">
                ${inputs}
            </form>
            <script>document.getElementById("_form_ecpay").submit();</script>
        `;

        return new NextResponse(formHtml, {
            headers: { 'Content-Type': 'text/html' },
        });

    } catch (error) {
        console.error('ECPay Checkout Error:', error);
        return NextResponse.json({ error: 'Failed to create ecpay order' }, { status: 500 });
    }
}
