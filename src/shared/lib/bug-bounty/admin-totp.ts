import { generateSecret, generateURI, verifySync } from 'otplib'

const ROOT_TOTP_ID = 'singleton'

export { ROOT_TOTP_ID }

export function totpIssuerName(): string {
  return process.env.BUG_BOUNTY_TOTP_ISSUER?.trim() || 'Bug Bounty admin'
}

export function generateTotpSecret(): string {
  return generateSecret()
}

export function totpKeyUri(args: { secret: string; accountLabel: string }): string {
  return generateURI({
    issuer: totpIssuerName(),
    label: args.accountLabel,
    secret: args.secret,
  })
}

export function verifyTotpToken(secret: string, code: string): boolean {
  const trimmed = code.replace(/\s/g, '')
  if (!/^\d{6}$/.test(trimmed)) return false
  try {
    const result = verifySync({
      secret,
      token: trimmed,
      epochTolerance: 1,
    })
    return result.valid === true
  } catch {
    return false
  }
}
