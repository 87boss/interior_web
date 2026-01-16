import crypto from 'crypto';

// NewebPay requires 32-byte keys and 16-byte IVs for AES-256-CBC.
// If your HashKey/HashIV are shorter/longer, you might need to adjust or pad, 
// but typically they are provided in correct length by NewebPay.
// In Test mode, we use default test values as fallbacks.

export function encrypt(data: Record<string, any>, hashKey: string, hashIV: string): string {
    // 1. Convert data object to query string
    const qs = new URLSearchParams(data).toString();

    // 2. AES-256-CBC Encrypt
    const cipher = crypto.createCipheriv('aes-256-cbc', hashKey, hashIV);
    let encrypted = cipher.update(qs, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return encrypted;
}

export function decrypt(encryptedHex: string, hashKey: string, hashIV: string): Record<string, any> {
    const decipher = crypto.createDecipheriv('aes-256-cbc', hashKey, hashIV);
    // Auto-padding is true by default, which removes PKCS7 padding
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    // Decrypted string is a JSON for some NewebPay responses, or Query String?
    // NewebPay TradeInfo is usually JSON inside the decrypted AES block.
    // Let's try JSON parse first, if fails, try parsing query string.

    try {
        return JSON.parse(decrypted);
    } catch (e) {
        // Fallback to query string parsing if it's not JSON
        const params = new URLSearchParams(decrypted);
        const result: Record<string, any> = {};
        params.forEach((value, key) => {
            result[key] = value;
        });
        return result;
    }
}

export function generateTradeSha(encryptedData: string, hashKey: string, hashIV: string): string {
    const raw = `HashKey=${hashKey}&${encryptedData}&HashIV=${hashIV}`;
    return crypto.createHash('sha256').update(raw).digest('hex').toUpperCase();
}
