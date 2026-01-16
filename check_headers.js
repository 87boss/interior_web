
const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, 'excel1/template.xlsx');

try {
    console.log(`Reading file: ${filePath}`);
    const workbook = XLSX.readFile(filePath);

    console.log('Sheet Names:', workbook.SheetNames);

    workbook.SheetNames.forEach(sheetName => {
        console.log(`\n--- Inspecting contents of sheet: ${sheetName} ---`);
        const sheet = workbook.Sheets[sheetName];
        // Convert to JSON to see content easily
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 0, defval: '' }); // header: 1 returns array of arrays

        // Print first 5 rows
        data.slice(0, 5).forEach((row, index) => {
            console.log(`Row ${index + 1}:`, JSON.stringify(row));
        });
    });

} catch (error) {
    console.error('Error reading excel:', error.message);
}
