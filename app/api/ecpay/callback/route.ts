
import { NextRequest, NextResponse } from 'next/server';
import { generateCheckMacValue } from '@/lib/ecpay';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const data: Record<string, string> = {};
        formData.forEach((value, key) => {
            data[key] = value as string;
        });

        const { RtnCode, RtnMsg, MerchantTradeNo, CheckMacValue, TotalAmount } = data;

        // Verify Checksum
        // 1. Remove CheckMacValue from params
        const { CheckMacValue: _, ...params } = data;

        // Credentials
        const HashKey = process.env.ECPAY_HASH_KEY || '5294y06JbISpM5x9';
        const HashIV = process.env.ECPAY_HASH_IV || 'v77hoKGq4kWxNNIS';

        const calculatedMac = generateCheckMacValue(params, HashKey, HashIV);

        if (calculatedMac !== CheckMacValue) {
            console.error('ECPay Checksum Error', { received: CheckMacValue, calculated: calculatedMac });
            // ECPay expects '1|OK' if successful, but if checksum fails we should return error
            return new NextResponse('0|ChecksumFailed', { status: 400 });
        }

        console.log('ECPay Callback:', data);

        // Check if this is Client Redirect (OrderResultURL) or Server Callback (ReturnURL)
        const isClientRedirect = request.nextUrl.searchParams.get('client_redirect') === 'true';

        if (RtnCode === '1') { // 1 = Success
            // Update DB
            const order = await prisma.order.findUnique({
                where: { merchantTradeNo: MerchantTradeNo }
            });

            if (order) {
                await prisma.order.update({
                    where: { id: order.id },
                    data: {
                        status: 'PAID',
                        paymentDate: new Date(),
                        paymentType: 'ECPAY',
                    }
                });

                // Handle VIP Upgrade (Example logic)
                if (order.totalAmount === 499 && order.userId) {
                    const oneYearLater = new Date();
                    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
                    await prisma.user.update({
                        where: { id: order.userId },
                        data: { isVip: true, vipExpiresAt: oneYearLater }
                    });
                }
            }
        }

        if (isClientRedirect) {
            // Redirect user back to orders page
            const host = process.env.HOST_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : `http://localhost:3000`);
            return NextResponse.redirect(`${host}/orders`, 302);
        } else {
            // Server Callback response must be '1|OK'
            return new NextResponse('1|OK');
        }

    } catch (error) {
        console.error('ECPay Callback Error:', error);
        return new NextResponse('0|Error', { status: 500 });
    }
}
