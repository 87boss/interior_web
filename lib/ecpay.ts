import crypto from 'crypto';

export function generateCheckMacValue(params: Record<string, string>, hashKey: string, hashIV: string) {
  // 1. Sort by key
  const sortedKeys = Object.keys(params).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

  // 2. Concat
  let raw = `HashKey=${hashKey}`;
  sortedKeys.forEach(key => {
    raw += `&${key}=${params[key]}`;
  });
  raw += `&HashIV=${hashIV}`;

  // 3. URL Encode
  // ECPay specific encoding rules: .NET UrlEncode style
  let encoded = encodeURIComponent(raw).toLowerCase();

  // Fix specific characters to match ECPay requirement if needed (usually handled by encodeURIComponent but check docs)
  // ECPay .NET implementation might differ slightly, but standard encoding usually works for testing.
  // We need to replace %20 with + etc if using specific legacy encoding, but encodeURIComponent is standard.
  // However, ECPay requires: replace %2d -> -, %5f -> _, %2e -> ., %21 -> !, %2a -> *, %28 -> (, %29 -> )
  encoded = encoded
    .replace(/%2d/g, '-')
    .replace(/%5f/g, '_')
    .replace(/%2e/g, '.')
    .replace(/%21/g, '!')
    .replace(/%2a/g, '*')
    .replace(/%28/g, '(')
    .replace(/%29/g, ')')
    .replace(/%20/g, '+');

  // 4. SHA256
  return crypto.createHash('sha256').update(encoded).digest('hex').toUpperCase();
}
