
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

export async function GET() {
    try {
        // 1. Get products
        const products = await prisma.shopeeProduct.findMany({
            orderBy: { createdAt: 'desc' },
        });

        // 2. Load Template
        const filePath = path.join(process.cwd(), 'excel1', 'template.xlsx');
        if (!fs.existsSync(filePath)) {
            return NextResponse.json({ error: 'Template file not found' }, { status: 500 });
        }

        // Copy to temp to avoid file locking issues if open in Excel
        const tempPath = path.join(require('os').tmpdir(), `template_temp_${Date.now()}.xlsx`);
        fs.copyFileSync(filePath, tempPath);
        
        const workbook = XLSX.readFile(tempPath);
        const sheetName = '上傳模板';
        const sheet = workbook.Sheets[sheetName];

        if (!sheet) {
            return NextResponse.json({ error: 'Template sheet not found' }, { status: 500 });
        }

        // 3. Prepare Data
        // Map db fields to excel columns order
        // We need to know the exact column order! 
        // We can read Row 0 to map keys to column indices.

        const range = XLSX.utils.decode_range(sheet['!ref']!);
        const headers: string[] = [];
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 0 })];
            headers.push(cell ? cell.v.split('|')[0] : '');
        }

        const dataRows = products.map((p: any) => {
            const row: any[] = [];
            headers.forEach(header => {
                // Check if property exists in product object
                // Special handling for channel_id_XXXXX mapping
                let val = (p as any)[header];

                // If direct match failed, try replacing . with _ (channel_id.30001 -> channel_id_30001)
                if (val === undefined && header.includes('.')) {
                    const safeKey = header.replace('.', '_');
                    val = (p as any)[safeKey];
                }

                row.push(val ?? ''); // Default to empty string
            });
            return row;
        });

        // 4. Write Data starting at Row 5 (Index 5? 0-based. Usually Row 5 is the 6th row.
        // Let's assume Row 5 (index 5) is where data starts.
        // Use sheet_add_aoa

        // START_ROW logic:
        // Row 0: Headers
        // Row 1: Chinese
        // Row 2: Chinese
        // Row 3: Mandatory
        // Row 4: Example/Instructions
        // Row 5: Start Data

        const START_ROW = 5;

        XLSX.utils.sheet_add_aoa(sheet, dataRows, { origin: -1 }); // origin -1 appends to end? No, specific start is better.
        // Actually, simply appending to the end of the sheet is safer if we want to keep existing examples, 
        // BUT usually we want to clear examples or just start at a fixed row.
        // Let's assume we start at Row 5 and overwrite/add.

        XLSX.utils.sheet_add_aoa(sheet, dataRows, { origin: { r: START_ROW, c: 0 } });

        // 5. Buffer
        const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        // 6. Return response
        return new NextResponse(buffer, {
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': 'attachment; filename="shoppy_upload.xlsx"',
            },
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: `Failed to generate excel: ${error instanceof Error ? error.message : String(error)}` }, { status: 500 });
    }
}
