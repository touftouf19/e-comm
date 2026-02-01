import crypto from "crypto"
import { prisma } from "@/lib/prisma"

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 10
const LOCKOUT_MAX = 5
const LOCKOUT_MS = 15 * 60 * 1000

export function hashToken(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex")
}

export function generateNumericCode(length = 6) {
  const digits = "0123456789"
  let out = ""
  for (let i = 0; i < length; i++) {
    out += digits[Math.floor(Math.random() * digits.length)]
  }
  return out
}

export function generateToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex")
}

function getHeader(req: any, name: string) {
  const headers = req?.headers
  if (!headers) return ""
  if (typeof headers.get === "function") return headers.get(name) || ""
  const direct = headers[name]
  if (typeof direct === "string") return direct
  if (Array.isArray(direct)) return direct[0] || ""
  if (typeof headers[name.toLowerCase()] === "string") return headers[name.toLowerCase()]
  return ""
}

export function getClientIp(req: any) {
  const xf = getHeader(req, "x-forwarded-for")
  const xr = getHeader(req, "x-real-ip")
  const ip = xf.split(",")[0]?.trim() || xr.trim()
  return ip || "unknown"
}

async function upsertRateLimit(key: string, type: "IP" | "EMAIL") {
  const now = new Date()
  const existing = await prisma.authRateLimit.findUnique({
    where: { key_type: { key, type } },
  })
  if (!existing) {
    return prisma.authRateLimit.create({
      data: { key, type, count: 1, windowStart: now, lastAttemptAt: now },
    })
  }

  const windowMs = now.getTime() - existing.windowStart.getTime()
  if (windowMs > RATE_LIMIT_WINDOW_MS) {
    return prisma.authRateLimit.update({
      where: { id: existing.id },
      data: { count: 1, windowStart: now, lastAttemptAt: now, lockedUntil: null },
    })
  }

  return prisma.authRateLimit.update({
    where: { id: existing.id },
    data: { count: existing.count + 1, lastAttemptAt: now },
  })
}

async function getRateLimit(key: string, type: "IP" | "EMAIL") {
  return prisma.authRateLimit.findUnique({
    where: { key_type: { key, type } },
  })
}

export async function consumeRateLimit(key: string, type: "IP" | "EMAIL") {
  const now = new Date()
  const current = await upsertRateLimit(key, type)
  if (current.lockedUntil && current.lockedUntil > now) {
    return { ok: false, retryAt: current.lockedUntil }
  }
  if (current.count > RATE_LIMIT_MAX) {
    const lockedUntil = new Date(now.getTime() + RATE_LIMIT_WINDOW_MS)
    await prisma.authRateLimit.update({
      where: { id: current.id },
      data: { lockedUntil },
    })
    return { ok: false, retryAt: lockedUntil }
  }
  return { ok: true, retryAt: null as Date | null }
}

export async function resetRateLimit(key: string, type: "IP" | "EMAIL") {
  const existing = await getRateLimit(key, type)
  if (!existing) return
  await prisma.authRateLimit.update({
    where: { id: existing.id },
    data: { count: 0, lockedUntil: null, windowStart: new Date(), lastAttemptAt: new Date() },
  })
}

export async function recordFailedLogin(userId: string) {
  const now = new Date()
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { failedLoginCount: true, lastFailedLoginAt: true, lockedUntil: true },
  })
  if (!user) return
  const last = user.lastFailedLoginAt
  const withinWindow = last ? now.getTime() - last.getTime() <= LOCKOUT_MS : true
  const nextCount = withinWindow ? user.failedLoginCount + 1 : 1
  const lockedUntil = nextCount >= LOCKOUT_MAX ? new Date(now.getTime() + LOCKOUT_MS) : null
  await prisma.user.update({
    where: { id: userId },
    data: {
      failedLoginCount: nextCount,
      lastFailedLoginAt: now,
      lockedUntil,
    },
  })
}

export async function clearFailedLogin(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { failedLoginCount: 0, lastFailedLoginAt: null, lockedUntil: null },
  })
}

export async function assertNotLocked(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { lockedUntil: true },
  })
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    return { locked: true, until: user.lockedUntil }
  }
  return { locked: false, until: null as Date | null }
}

export async function createEmailOtp(userId: string, ttlMinutes = 10) {
  const code = generateNumericCode(6)
  const codeHash = hashToken(code)
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000)
  await prisma.emailOtp.create({
    data: { userId, codeHash, expiresAt },
  })
  return code
}

export async function verifyEmailOtp(userId: string, code: string) {
  const codeHash = hashToken(code)
  const record = await prisma.emailOtp.findFirst({
    where: {
      userId,
      codeHash,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  })
  if (!record) return false
  await prisma.emailOtp.update({ where: { id: record.id }, data: { usedAt: new Date() } })
  return true
}

export async function createPasswordResetToken(userId: string, ttlMinutes = 30) {
  const token = generateToken(32)
  const tokenHash = hashToken(token)
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000)
  await prisma.passwordResetToken.create({
    data: { userId, tokenHash, expiresAt },
  })
  return token
}

export async function verifyPasswordResetToken(token: string) {
  const tokenHash = hashToken(token)
  const record = await prisma.passwordResetToken.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
  })
  if (!record) return null
  return record
}

export async function markPasswordResetUsed(id: string) {
  await prisma.passwordResetToken.update({ where: { id }, data: { usedAt: new Date() } })
}

export function validateStrongPassword(password: string) {
  const errors: string[] = []
  if (password.length < 8) errors.push("min 8 caractères")
  if (!/[A-Z]/.test(password)) errors.push("1 majuscule")
  if (!/[a-z]/.test(password)) errors.push("1 minuscule")
  if (!/[0-9]/.test(password)) errors.push("1 chiffre")
  if (!/[^A-Za-z0-9]/.test(password)) errors.push("1 symbole")
  return { ok: errors.length === 0, errors }
}
