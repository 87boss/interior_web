
const XLSX = require('xlsx');
const fs = require('fs');

const FILE_PATH = 'excel1/template.xlsx';

function analyzeExcel() {
    if (!fs.existsSync(FILE_PATH)) {
        console.error('File not found:', FILE_PATH);
        return;
    }

    const workbook = XLSX.readFile(FILE_PATH);
    console.log('Sheet Names:', workbook.SheetNames);

    // Usually there is a hidden sheet for validation or instructions
    workbook.SheetNames.forEach(sheetName => {
        console.log(`\n--- Sheet: ${sheetName} ---`);
        const sheet = workbook.Sheets[sheetName];

        // Peek at first few rows to see if it's a data definition sheet
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }).slice(0, 10);
        console.log(JSON.stringify(data, null, 2));
    });
}

analyzeExcel();
