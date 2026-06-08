// TOTP (Time-based One-Time Password) utilities
// RFC 6238 compliant implementation using Web Crypto API

export function generateTOTPSecret(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let secret = ''
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  for (let i = 0; i < 16; i++) {
    secret += chars[array[i] % 32]
  }
  return secret
}

export function formatSecretForDisplay(secret: string): string {
  return secret.match(/.{1,4}/g)?.join(' ') || secret
}

function base32Decode(input: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const cleanInput = input.toUpperCase().replace(/[^A-Z2-7]/g, '')
  
  let bits = ''
  for (const char of cleanInput) {
    const val = alphabet.indexOf(char)
    if (val === -1) continue
    bits += val.toString(2).padStart(5, '0')
  }
  
  const bytes = []
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2))
  }
  
  return new Uint8Array(bytes)
}

export async function generateTOTP(secret: string, timeStep: number = 30): Promise<string> {
  const key = base32Decode(secret)
  const time = Math.floor(Date.now() / 1000 / timeStep)
  
  const timeBuffer = new ArrayBuffer(8)
  const timeView = new DataView(timeBuffer)
  timeView.setUint32(4, time, false)
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key.buffer as ArrayBuffer,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, timeBuffer)
  const hmac = new Uint8Array(signature)
  
  const offset = hmac[hmac.length - 1] & 0x0f
  const binary = 
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  
  const otp = binary % 1000000
  return otp.toString().padStart(6, '0')
}

export async function verifyTOTP(token: string, secret: string): Promise<boolean> {
  // Check current time window
  const currentCode = await generateTOTP(secret)
  if (token === currentCode) return true
  
  // Also check previous time window (±30 seconds tolerance)
  const time = Math.floor(Date.now() / 1000 / 30)
  const key = base32Decode(secret)
  
  // Previous time window
  const prevTimeBuffer = new ArrayBuffer(8)
  const prevTimeView = new DataView(prevTimeBuffer)
  prevTimeView.setUint32(4, time - 1, false)
  
  const prevCryptoKey = await crypto.subtle.importKey(
    'raw',
    key.buffer as ArrayBuffer,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  )
  
  const prevSignature = await crypto.subtle.sign('HMAC', prevCryptoKey, prevTimeBuffer)
  const prevHmac = new Uint8Array(prevSignature)
  
  const prevOffset = prevHmac[prevHmac.length - 1] & 0x0f
  const prevBinary = 
    ((prevHmac[prevOffset] & 0x7f) << 24) |
    ((prevHmac[prevOffset + 1] & 0xff) << 16) |
    ((prevHmac[prevOffset + 2] & 0xff) << 8) |
    (prevHmac[prevOffset + 3] & 0xff)
  
  const prevOtp = (prevBinary % 1000000).toString().padStart(6, '0')
  if (token === prevOtp) return true
  
  // Next time window
  const nextTimeBuffer = new ArrayBuffer(8)
  const nextTimeView = new DataView(nextTimeBuffer)
  nextTimeView.setUint32(4, time + 1, false)
  
  const nextSignature = await crypto.subtle.sign('HMAC', prevCryptoKey, nextTimeBuffer)
  const nextHmac = new Uint8Array(nextSignature)
  
  const nextOffset = nextHmac[nextHmac.length - 1] & 0x0f
  const nextBinary = 
    ((nextHmac[nextOffset] & 0x7f) << 24) |
    ((nextHmac[nextOffset + 1] & 0xff) << 16) |
    ((nextHmac[nextOffset + 2] & 0xff) << 8) |
    (nextHmac[nextOffset + 3] & 0xff)
  
  const nextOtp = (nextBinary % 1000000).toString().padStart(6, '0')
  return token === nextOtp
}

export function generateTOTPUri(secret: string, email: string, issuer: string = 'HackPlatform'): string {
  return `otpauth://totp/${issuer}:${encodeURIComponent(email)}?secret=${secret}&issuer=${issuer}`
}
