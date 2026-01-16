const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, 'excel1', 'shoppy03.xlsx');
const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets['上傳模板'];
const range = XLSX.utils.decode_range(sheet['!ref']);

let headers = [];
for (let C = range.s.c; C <= range.e.c; ++C) {
    const cell = sheet[XLSX.utils.encode_cell({ c: C, r: 0 })]; // Row 0
    if (cell && cell.v) {
        headers.push(cell.v.split('|')[0]); // Clean up 'name|0|0'
    }
}

console.log("ALL HEADERS:");
console.log(JSON.stringify(headers, null, 2));
