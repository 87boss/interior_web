const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, 'excel1', 'template.xlsx');
const workbook = XLSX.readFile(filePath);
workbook.SheetNames.forEach(name => {
    console.log(`Checking sheet: ${name}`);
    const sheet = workbook.Sheets[name];
    if (!sheet['!ref']) return;
    const range = XLSX.utils.decode_range(sheet['!ref']);

    for (let R = 0; R <= 5; ++R) {
        let rowValues = [];
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cell_address = { c: C, r: R };
            const cell_ref = XLSX.utils.encode_cell(cell_address);
            const cell = sheet[cell_ref];
            rowValues.push(cell ? cell.v : undefined);
        }
        if (rowValues.includes('ps_product_name')) {
            console.log(`FOUND HEADERS in sheet '${name}' at Row ${R + 1}`);
            rowValues.forEach((h, i) => {
                if (h) console.log(`${h}`);
            });
            return; // Found it
        }
    }
});
