module.exports = [
"[project]/Desktop/website/ecomerceWebsite/app/favicon.ico.mjs { IMAGE => \"[project]/Desktop/website/ecomerceWebsite/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/app/favicon.ico.mjs { IMAGE => \"[project]/Desktop/website/ecomerceWebsite/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)"));
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[project]/Desktop/website/ecomerceWebsite/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/app/layout.tsx [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/website/ecomerceWebsite/app/app/(auth)/(dashboard)/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/app/app/(auth)/(dashboard)/layout.tsx [app-rsc] (ecmascript)"));
}),
"[project]/Desktop/website/ecomerceWebsite/lib/utils.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn,
    "formatPrice",
    ()=>formatPrice,
    "generateOrderNumber",
    ()=>generateOrderNumber,
    "getSubdomain",
    ()=>getSubdomain
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/clsx/dist/clsx.mjs [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-rsc] (ecmascript)");
;
;
function cn(...inputs) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
function getSubdomain(host) {
    const mainDomain = ("TURBOPACK compile-time value", "localhost:3000") || 'localhost:3000';
    // Enlever le port si présent
    const cleanHost = host.split(':')[0];
    const cleanMainDomain = mainDomain.split(':')[0];
    // Si on est sur le domaine principal, pas de subdomain
    if (cleanHost === cleanMainDomain || cleanHost === 'localhost') {
        return null;
    }
    // Extraire le subdomain
    const parts = cleanHost.split('.');
    const mainParts = cleanMainDomain.split('.');
    if (parts.length > mainParts.length) {
        return parts[0];
    }
    return null;
}
function formatPrice(price, currency = 'DZD') {
    return new Intl.NumberFormat('fr-DZ', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2
    }).format(price);
}
function generateOrderNumber() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORD-${timestamp}-${random}`;
}
}),
"[project]/Desktop/website/ecomerceWebsite/app/app/(auth)/(dashboard)/dashboard/page.tsx [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {

const e = new Error("Could not parse module '[project]/Desktop/website/ecomerceWebsite/app/app/(auth)/(dashboard)/dashboard/page.tsx', file not found");
e.code = 'MODULE_UNPARSABLE';
throw e;
}),
"[project]/Desktop/website/ecomerceWebsite/app/app/(auth)/(dashboard)/dashboard/page.tsx [app-rsc] (ecmascript, Next.js Server Component)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/app/app/(auth)/(dashboard)/dashboard/page.tsx [app-rsc] (ecmascript)"));
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__93e52f69._.js.map