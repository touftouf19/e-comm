module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/Desktop/website/ecomerceWebsite/lib/prisma.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "prisma",
    ()=>prisma
]);
// lib/prisma.ts
var __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f40$prisma$2f$client$29$__ = __turbopack_context__.i("[externals]/@prisma/client [external] (@prisma/client, cjs, [project]/Desktop/website/ecomerceWebsite/node_modules/@prisma/client)");
;
const globalForPrisma = /*TURBOPACK member replacement*/ __turbopack_context__.g;
const prisma = globalForPrisma.prisma ?? new __TURBOPACK__imported__module__$5b$externals$5d2f40$prisma$2f$client__$5b$external$5d$__$2840$prisma$2f$client$2c$__cjs$2c$__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f40$prisma$2f$client$29$__["PrismaClient"]({
    log: [
        "query",
        "error",
        "warn"
    ]
});
if ("TURBOPACK compile-time truthy", 1) {
    globalForPrisma.prisma = prisma;
}
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[project]/Desktop/website/ecomerceWebsite/lib/auth-security.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "assertNotLocked",
    ()=>assertNotLocked,
    "clearFailedLogin",
    ()=>clearFailedLogin,
    "consumeRateLimit",
    ()=>consumeRateLimit,
    "createEmailOtp",
    ()=>createEmailOtp,
    "createPasswordResetToken",
    ()=>createPasswordResetToken,
    "generateNumericCode",
    ()=>generateNumericCode,
    "generateToken",
    ()=>generateToken,
    "getClientIp",
    ()=>getClientIp,
    "hashToken",
    ()=>hashToken,
    "markPasswordResetUsed",
    ()=>markPasswordResetUsed,
    "recordFailedLogin",
    ()=>recordFailedLogin,
    "resetRateLimit",
    ()=>resetRateLimit,
    "validateStrongPassword",
    ()=>validateStrongPassword,
    "verifyEmailOtp",
    ()=>verifyEmailOtp,
    "verifyPasswordResetToken",
    ()=>verifyPasswordResetToken
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/lib/prisma.ts [app-route] (ecmascript)");
;
;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 10;
const LOCKOUT_MAX = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
function hashToken(value) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createHash("sha256").update(value).digest("hex");
}
function generateNumericCode(length = 6) {
    const digits = "0123456789";
    let out = "";
    for(let i = 0; i < length; i++){
        out += digits[Math.floor(Math.random() * digits.length)];
    }
    return out;
}
function generateToken(bytes = 32) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(bytes).toString("hex");
}
function getClientIp(req) {
    const xf = req.headers.get("x-forwarded-for") || "";
    const xr = req.headers.get("x-real-ip") || "";
    const ip = xf.split(",")[0]?.trim() || xr.trim();
    return ip || "unknown";
}
async function upsertRateLimit(key, type) {
    const now = new Date();
    const existing = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.findUnique({
        where: {
            key_type: {
                key,
                type
            }
        }
    });
    if (!existing) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.create({
            data: {
                key,
                type,
                count: 1,
                windowStart: now,
                lastAttemptAt: now
            }
        });
    }
    const windowMs = now.getTime() - existing.windowStart.getTime();
    if (windowMs > RATE_LIMIT_WINDOW_MS) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.update({
            where: {
                id: existing.id
            },
            data: {
                count: 1,
                windowStart: now,
                lastAttemptAt: now,
                lockedUntil: null
            }
        });
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.update({
        where: {
            id: existing.id
        },
        data: {
            count: existing.count + 1,
            lastAttemptAt: now
        }
    });
}
async function getRateLimit(key, type) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.findUnique({
        where: {
            key_type: {
                key,
                type
            }
        }
    });
}
async function consumeRateLimit(key, type) {
    const now = new Date();
    const current = await upsertRateLimit(key, type);
    if (current.lockedUntil && current.lockedUntil > now) {
        return {
            ok: false,
            retryAt: current.lockedUntil
        };
    }
    if (current.count > RATE_LIMIT_MAX) {
        const lockedUntil = new Date(now.getTime() + RATE_LIMIT_WINDOW_MS);
        await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.update({
            where: {
                id: current.id
            },
            data: {
                lockedUntil
            }
        });
        return {
            ok: false,
            retryAt: lockedUntil
        };
    }
    return {
        ok: true,
        retryAt: null
    };
}
async function resetRateLimit(key, type) {
    const existing = await getRateLimit(key, type);
    if (!existing) return;
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].authRateLimit.update({
        where: {
            id: existing.id
        },
        data: {
            count: 0,
            lockedUntil: null,
            windowStart: new Date(),
            lastAttemptAt: new Date()
        }
    });
}
async function recordFailedLogin(userId) {
    const now = new Date();
    const user = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].user.findUnique({
        where: {
            id: userId
        },
        select: {
            failedLoginCount: true,
            lastFailedLoginAt: true,
            lockedUntil: true
        }
    });
    if (!user) return;
    const last = user.lastFailedLoginAt;
    const withinWindow = last ? now.getTime() - last.getTime() <= LOCKOUT_MS : true;
    const nextCount = withinWindow ? user.failedLoginCount + 1 : 1;
    const lockedUntil = nextCount >= LOCKOUT_MAX ? new Date(now.getTime() + LOCKOUT_MS) : null;
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].user.update({
        where: {
            id: userId
        },
        data: {
            failedLoginCount: nextCount,
            lastFailedLoginAt: now,
            lockedUntil
        }
    });
}
async function clearFailedLogin(userId) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].user.update({
        where: {
            id: userId
        },
        data: {
            failedLoginCount: 0,
            lastFailedLoginAt: null,
            lockedUntil: null
        }
    });
}
async function assertNotLocked(userId) {
    const user = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].user.findUnique({
        where: {
            id: userId
        },
        select: {
            lockedUntil: true
        }
    });
    if (user?.lockedUntil && user.lockedUntil > new Date()) {
        return {
            locked: true,
            until: user.lockedUntil
        };
    }
    return {
        locked: false,
        until: null
    };
}
async function createEmailOtp(userId, ttlMinutes = 10) {
    const code = generateNumericCode(6);
    const codeHash = hashToken(code);
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].emailOtp.create({
        data: {
            userId,
            codeHash,
            expiresAt
        }
    });
    return code;
}
async function verifyEmailOtp(userId, code) {
    const codeHash = hashToken(code);
    const record = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].emailOtp.findFirst({
        where: {
            userId,
            codeHash,
            usedAt: null,
            expiresAt: {
                gt: new Date()
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
    if (!record) return false;
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].emailOtp.update({
        where: {
            id: record.id
        },
        data: {
            usedAt: new Date()
        }
    });
    return true;
}
async function createPasswordResetToken(userId, ttlMinutes = 30) {
    const token = generateToken(32);
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].passwordResetToken.create({
        data: {
            userId,
            tokenHash,
            expiresAt
        }
    });
    return token;
}
async function verifyPasswordResetToken(token) {
    const tokenHash = hashToken(token);
    const record = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].passwordResetToken.findFirst({
        where: {
            tokenHash,
            usedAt: null,
            expiresAt: {
                gt: new Date()
            }
        }
    });
    if (!record) return null;
    return record;
}
async function markPasswordResetUsed(id) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].passwordResetToken.update({
        where: {
            id
        },
        data: {
            usedAt: new Date()
        }
    });
}
function validateStrongPassword(password) {
    const errors = [];
    if (password.length < 8) errors.push("min 8 caractères");
    if (!/[A-Z]/.test(password)) errors.push("1 majuscule");
    if (!/[a-z]/.test(password)) errors.push("1 minuscule");
    if (!/[0-9]/.test(password)) errors.push("1 chiffre");
    if (!/[^A-Za-z0-9]/.test(password)) errors.push("1 symbole");
    return {
        ok: errors.length === 0,
        errors
    };
}
}),
"[project]/Desktop/website/ecomerceWebsite/app/api/register/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/lib/prisma.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/bcryptjs/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$auth$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/lib/auth-security.ts [app-route] (ecmascript)");
;
;
;
;
;
const registerSchema = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].object({
    firstName: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(2, "Le prénom doit contenir au moins 2 caractères"),
    lastName: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(2, "Le nom doit contenir au moins 2 caractères"),
    email: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().email("Email invalide"),
    phone: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(10, "Numéro de téléphone invalide"),
    password: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(8, "Le mot de passe doit contenir au moins 8 caractères"),
    tenantName: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(2, "Le nom de l'entreprise doit contenir au moins 2 caractères"),
    subdomain: __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].string().min(3, "Le sous-domaine doit contenir au moins 3 caractères").max(20, "Le sous-domaine ne peut pas dépasser 20 caractères").regex(/^[a-z0-9-]+$/, "Le sous-domaine ne peut contenir que des lettres minuscules, chiffres et tirets")
});
async function POST(req) {
    try {
        const body = await req.json();
        // Validation
        const validatedData = registerSchema.parse(body);
        // Vérifier si l'email existe déjà
        const existingUser = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].user.findUnique({
            where: {
                email: validatedData.email
            }
        });
        if (existingUser) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Cet email est déjà utilisé"
            }, {
                status: 400
            });
        }
        // Vérifier si le subdomain existe déjà
        const existingTenant = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].tenant.findUnique({
            where: {
                subdomain: validatedData.subdomain
            }
        });
        if (existingTenant) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Ce sous-domaine est déjà utilisé"
            }, {
                status: 400
            });
        }
        const pw = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$auth$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateStrongPassword"])(validatedData.password);
        if (!pw.ok) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: `Password faible: ${pw.errors.join(", ")}`
            }, {
                status: 400
            });
        }
        // Hasher le mot de passe
        const hashedPassword = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].hash(validatedData.password, 10);
        // Créer le tenant et l'utilisateur dans une transaction
        const result = await __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$lib$2f$prisma$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["prisma"].$transaction(async (tx)=>{
            // Créer le tenant
            const tenant = await tx.tenant.create({
                data: {
                    name: validatedData.tenantName,
                    subdomain: validatedData.subdomain,
                    email: validatedData.email,
                    phone: validatedData.phone,
                    status: 'TRIAL',
                    trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
                }
            });
            // Créer l'utilisateur
            const user = await tx.user.create({
                data: {
                    firstName: validatedData.firstName,
                    lastName: validatedData.lastName,
                    email: validatedData.email,
                    phone: validatedData.phone,
                    password: hashedPassword,
                    role: 'TENANT_ADMIN',
                    tenantId: tenant.id
                }
            });
            // Créer un store par défaut
            const store = await tx.store.create({
                data: {
                    name: `${validatedData.tenantName} Store`,
                    subdomain: validatedData.subdomain,
                    tenantId: tenant.id,
                    description: "Bienvenue dans votre boutique en ligne"
                }
            });
            return {
                tenant,
                user,
                store
            };
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            success: true,
            message: "Compte créé avec succès",
            data: {
                userId: result.user.id,
                tenantId: result.tenant.id,
                subdomain: result.tenant.subdomain
            }
        });
    } catch (error) {
        console.error("Registration error:", error);
        if (error instanceof __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z$3e$__["z"].ZodError) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: error.issues[0].message
            }, {
                status: 400
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Une erreur est survenue lors de la création du compte"
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__9db170c2._.js.map