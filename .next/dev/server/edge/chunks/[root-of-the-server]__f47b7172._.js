(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["chunks/[root-of-the-server]__f47b7172._.js",
"[externals]/node:buffer [external] (node:buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[project]/Desktop/website/ecomerceWebsite/middleware.ts [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "config",
    ()=>config,
    "middleware",
    ()=>middleware
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next/dist/esm/server/web/exports/index.js [middleware-edge] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2d$auth$2f$jwt$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Desktop/website/ecomerceWebsite/node_modules/next-auth/jwt/index.js [middleware-edge] (ecmascript)");
;
;
const RESERVED_SUBDOMAINS = new Set([
    "www",
    "localhost",
    "app",
    "admin"
]);
function getSubdomain(host) {
    // host examples:
    // - localhost:3000
    // - app.localhost:3000
    // - kigoo.localhost:3000
    const noPort = host.split(":")[0] // remove :3000
    ;
    const parts = noPort.split(".") // ["app","localhost"]
    ;
    if (parts.length <= 1) return null;
    return parts[0];
}
async function middleware(req) {
    const host = req.headers.get("host") || "";
    const subdomain = getSubdomain(host);
    const { pathname, search } = req.nextUrl;
    // Ignore Next internal paths & static files
    if (pathname.startsWith("/_next") || pathname.startsWith("/favicon.ico") || pathname.startsWith("/robots.txt") || pathname.startsWith("/sitemap.xml") || pathname.match(/\.(.*)$/) // any file extension
    ) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // 0.a) CSRF protection for custom APIs
    if (pathname.startsWith("/api")) {
        const method = req.method.toUpperCase();
        if (![
            "GET",
            "HEAD",
            "OPTIONS"
        ].includes(method)) {
            const origin = req.headers.get("origin") || "";
            const allowedOrigin = origin && (origin.includes(host) || origin === `https://${host}` || origin === `http://${host}`);
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    // 0) Dashboard guard for staff
    if (pathname.startsWith("/dashboard")) {
        const token = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2d$auth$2f$jwt$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["getToken"])({
            req,
            secret: process.env.NEXTAUTH_SECRET
        });
        if (!token) {
            const url = req.nextUrl.clone();
            url.pathname = "/login";
            url.search = "";
            return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
        }
        const role = String(token.role || "");
        if (role === "TENANT_USER") {
            const allowed = pathname.startsWith("/dashboard/products") || pathname.startsWith("/dashboard/orders");
            if (!allowed) {
                const url = req.nextUrl.clone();
                url.pathname = "/dashboard/products";
                url.search = "";
                return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
            }
        }
        // idle timeout 2 hours
        const lastActive = req.cookies.get("last_active")?.value;
        const now = Date.now();
        if (lastActive) {
            const last = Number(lastActive);
            if (!Number.isNaN(last) && now - last > 2 * 60 * 60 * 1000) {
                const url = req.nextUrl.clone();
                url.pathname = "/login";
                url.search = "";
                const res = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
                res.cookies.set("last_active", "", {
                    expires: new Date(0),
                    path: "/"
                });
                res.cookies.set("next-auth.session-token", "", {
                    expires: new Date(0),
                    path: "/"
                });
                res.cookies.set("__Secure-next-auth.session-token", "", {
                    expires: new Date(0),
                    path: "/"
                });
                return res;
            }
        }
        const res = __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
        res.cookies.set("last_active", String(now), {
            path: "/",
            httpOnly: true
        });
        return res;
    }
    // 1) admin.localhost -> /admin/*
    if (subdomain === "admin") {
        const url = req.nextUrl.clone();
        url.pathname = `/admin${pathname}`;
        url.search = search;
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].rewrite(url);
    }
    // 2) app.localhost / app.lvh.me -> redirect to /app/*
    //    app.localhost:3000/    -> /app
    //    app.localhost:3000/stores -> /app/stores
    if (subdomain === "app") {
        const url = req.nextUrl.clone();
        if (pathname === "/") {
            url.pathname = "/app";
        } else if (!pathname.startsWith("/app")) {
            url.pathname = `/app${pathname}`;
        }
        // if pathname already starts with /app, don't modify it
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
    }
    // 3) store subdomain -> /storefront/[subdomain]/*
    //    e.g. zaza.localhost:3000/    -> /storefront/zaza
    //         zaza.localhost:3000/product -> /storefront/zaza/product
    if (subdomain && !RESERVED_SUBDOMAINS.has(subdomain)) {
        const url = req.nextUrl.clone();
        url.pathname = `/storefront/${subdomain}${pathname}`;
        return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].rewrite(url);
    }
    // 4) default: landing (localhost)
    return __TURBOPACK__imported__module__$5b$project$5d2f$Desktop$2f$website$2f$ecomerceWebsite$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$exports$2f$index$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
}
const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico).*)"
    ]
};
}),
]);

//# sourceMappingURL=%5Broot-of-the-server%5D__f47b7172._.js.map