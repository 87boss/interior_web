const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, 'excel1', 'shoppy03.xlsx');
const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets['上傳模板'];

if (!sheet) {
    console.log("Sheet '上傳模板' not found!");
    process.exit(1);
}

const range = XLSX.utils.decode_range(sheet['!ref']);
// Print first 5 rows
for (let R = 0; R <= 4; ++R) {
    let row = [];
    for (let C = range.s.c; C <= range.e.c; ++C) {
        const cell = sheet[XLSX.utils.encode_cell({ c: C, r: R })];
        row.push(cell ? cell.v : null);
    }
    console.log(`Row ${R}:`, JSON.stringify(row));
}
