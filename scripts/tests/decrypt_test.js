
const crypto = require('crypto');

const hexData = "12ad5c300ff463989d4497bc5567356a3dcf365d667c1b03cf249c15e0f489384c0a88d5ecc3243e5b0d546266c9b46a2166291ef1fcd3fe69491d2cc28b158eee1b17f28e3ea472efb3a140a28c6ee818de907f91c2cdc87012643cae651867d7a41ab3de6ed7197e5537e605c9b59e4b14570cb0a54139f60f9d6376f0dcff0f7aeaeacf75a830918a3ebefdd66362df454d1b3daa55c4d3250419d46988a7";
// Default Test Keys commonly found in NewebPay docs
const HashKey = "TestHashKey12345678901234567890";
const HashIV = "TestHashIV123456";

try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', HashKey, HashIV);
    let decrypted = decipher.update(hexData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    console.log("Decrypted (UTF8):", decrypted);
} catch (error) {
    console.error("Decryption failed:", error.message);
}
