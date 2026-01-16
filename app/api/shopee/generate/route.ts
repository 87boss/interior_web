
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function POST(request: Request) {
    try {
        // 1. Get uploaded file
        const formData = await request.formData();
        const file = formData.get('file') as File | null;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        // 2. Read file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const workbook = XLSX.read(buffer, { type: 'buffer' });

        // 3. Get Products
        const products = await prisma.shopeeProduct.findMany({
            orderBy: { createdAt: 'desc' },
        });

        // 4. Find Sheet
        // Prefer '上傳模板', otherwise take first sheet
        let sheetName = '上傳模板';
        if (!workbook.Sheets[sheetName]) {
            sheetName = workbook.SheetNames[0];
        }
        const sheet = workbook.Sheets[sheetName];

        if (!sheet) {
            return NextResponse.json({ error: 'Invalid template: No sheets found' }, { status: 400 });
        }

        // 5. Map Headers (Same logic as download route)
        const range = XLSX.utils.decode_range(sheet['!ref']!);
        const headers: string[] = [];
        // Assuming headers are in Row 0 (Index 0)
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 0 })];
            headers.push(cell ? cell.v.split('|')[0] : '');
        }

        const dataRows = products.map((p: any) => {
            const row: any[] = [];
            headers.forEach(header => {
                let val: any = undefined;

                // 1. Try direct match
                if ((p as any)[header] !== undefined) {
                    val = (p as any)[header];
                }
                // 2. Try replacing . with _ (channel_id.30001 -> channel_id_30001)
                else if (header.includes('.')) {
                    const safeKey = header.replace('.', '_');
                    val = (p as any)[safeKey];
                }

                // --- Vibe Coding Best Practices ---

                // Logic 1: Channel IDs (Logistics)
                // Map boolean/string to strict "開啟" / "關閉"
                if (header.startsWith('channel_id')) {
                    if (val === '開啟' || val === true || val === 'true') {
                        val = '開啟';
                    } else {
                        val = '關閉'; // Default to Closed if missing or false
                    }
                }

                // Logic 2: Price Validation
                if (header === 'ps_price') {
                    val = val ? Number(val) : 0;
                    if (val === 0) console.warn(`Product ${p.id} has 0 price`);
                }

                // Logic 3: Stock Validation
                if (header === 'ps_stock') {
                    val = val ? Number(val) : 0;
                }

                // Logic 4: Condition (Always New per user request)
                if (header === 'ps_condition') {
                    val = '全新';
                }

                row.push(val ?? '');
            });
            return row;
        });

        // 6. Write Data (Overwrite or Append)
        // Row 1 (Index 0): Headers
        // Row 6 (Index 5): Instructions/Dropdowns
        // Row 7 (Index 6): Start of Data (Examples usually here)
        const START_ROW = 6;
        XLSX.utils.sheet_add_aoa(sheet, dataRows, { origin: { r: START_ROW, c: 0 } });

        // 7. Return New Excel
        const newBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        return new NextResponse(newBuffer, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="shopee_generated_${Date.now()}.xlsx"`,
            },
        });

    } catch (error) {
        console.error('Generate failed:', error);
        return NextResponse.json({ error: `Generation failed: ${error instanceof Error ? error.message : String(error)}` }, { status: 500 });
    }
}
