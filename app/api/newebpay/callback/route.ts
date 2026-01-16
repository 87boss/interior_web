import { NextRequest, NextResponse } from 'next/server';
import { decrypt, generateTradeSha } from '@/lib/newebpay';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const MerchantID = formData.get('MerchantID') as string;
        const TradeInfo = formData.get('TradeInfo') as string;
        const TradeSha = formData.get('TradeSha') as string;

        const HashKey = process.env.NEWEBPAY_HASH_KEY || 'rnrZf22S2f2mC0H4YLrrbQWnpEPfWag0';
        const HashIV = process.env.NEWEBPAY_HASH_IV || 'CKOsRGkEwK2rXY7P';

        // 1. Verify SHA (Integrity Check)
        const calculatedSha = generateTradeSha(TradeInfo, HashKey, HashIV);
        if (calculatedSha !== TradeSha) {
            console.error('NewebPay SHA Mismatch', { calculated: calculatedSha, received: TradeSha });
            return new NextResponse('CheckMacValue Error', { status: 400 });
        }

        // 2. Decrypt
        const decryptedData = decrypt(TradeInfo, HashKey, HashIV);
        console.log('NewebPay Decrypted:', decryptedData);

        const { Status, Message, Result } = decryptedData;

        // 3. Process Payment
        if (Status === 'SUCCESS') {
            const { MerchantOrderNo, PayTime, PaymentType } = Result;

            const order = await prisma.order.findUnique({
                where: { merchantTradeNo: MerchantOrderNo }
            });

            if (order) {
                // Update Order Status
                await prisma.order.update({
                    where: { id: order.id },
                    data: {
                        status: 'PAID',
                        paymentDate: new Date(),
                        paymentType: 'NEWEBPAY',
                    }
                });

                // Helper: VIP Upgrade (Simple rule: amount > 499)
                if (order.totalAmount >= 499 && order.userId) {
                    // Check if user is already VIP? Or just extend? 
                    // For simplicity, just set to VIP for 1 year from now.
                    const oneYearLater = new Date();
                    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

                    await prisma.user.update({
                        where: { id: order.userId },
                        data: {
                            isVip: true,
                            vipExpiresAt: oneYearLater
                        }
                    });
                }
            } else {
                console.error(`Order not found for MerchantTradeNo: ${MerchantOrderNo}`);
            }
        } else {
            console.error(`NewebPay Payment Failed: ${Message} (${Status})`);
            // We might want to mark order as FAILED in DB? 
            // Currently keeping as PENDING allows retry or manual check.
        }

        // 4. Determine Response based on 'from' query param
        const url = new URL(request.url);
        const from = url.searchParams.get('from');

        if (from === 'notify') {
            // Server-to-Server callback: Just return OK
            return new NextResponse('OK', { status: 200 });
        } else {
            // Client Redirect (ReturnURL): Redirect user to orders page
            const host = process.env.HOST_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `http://localhost:3000`);
            return NextResponse.redirect(`${host}/orders`, 302);
        }

    } catch (error) {
        console.error('NewebPay Callback Error:', error);
        return new NextResponse('Error', { status: 500 });
    }
}
