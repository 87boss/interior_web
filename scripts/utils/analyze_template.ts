
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

const filePath = path.join(process.cwd(), 'excel1', 'template.xlsx');
const workbook = XLSX.readFile(filePath);
const sheetName = '上傳模板';
const sheet = workbook.Sheets[sheetName];

if (!sheet) {
    console.error('Sheet not found');
    process.exit(1);
}

// Find header row (ps_category)
let headerRowIndex = -1;
for (let R = 0; R <= 20; ++R) {
    const cell = sheet[XLSX.utils.encode_cell({ c: 0, r: R })]; // Column A
    if (cell && cell.v && String(cell.v).includes('ps_category')) {
        headerRowIndex = R;
        console.log(`FOUND HEADER AT ROW ${R + 1}:`, cell.v);
        break;
    }
}

if (headerRowIndex !== -1) {
    // Print Headers (Row 1, Index 0)
    const headers: string[] = [];
    for (let C = 0; C <= 30; ++C) {
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 0 })];
        headers.push(cell ? String(cell.v).substring(0, 20) : '');
    }
    console.log('HEADERS (Row 1):', headers);

    // Print Row 5 (Index 4) - Article suggests valid start?
    const row5: string[] = [];
    for (let C = 0; C <= 30; ++C) {
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 4 })];
        row5.push(cell ? String(cell.v).substring(0, 20) : '');
    }
    console.log('Row 5 (Index 4):', row5);

    // Print Row 6 (Index 5)
    const row6: string[] = [];
    for (let C = 0; C <= 30; ++C) {
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 5 })];
        row6.push(cell ? String(cell.v).substring(0, 20) : '');
    }
    console.log('Row 6 (Index 5):', row6);

    // Print Row 7 (Index 6) - Data 1
    const row7: string[] = [];
    for (let C = 0; C <= 30; ++C) {
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 6 })];
        row7.push(cell ? String(cell.v).substring(0, 20) : '');
    }
    console.log('Row 7 (Index 6):', row7);

    // Print Row 8 (Index 7) - Data 2
    const row8: string[] = [];
    for (let C = 0; C <= 30; ++C) {
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 7 })];
        row8.push(cell ? String(cell.v).substring(0, 20) : '');
    }
    console.log('Row 8 (Index 7):', row8);
} else {
    console.log('Header ps_category NOT FOUND in first 20 rows');
}
