import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

const RESERVED_SUBDOMAINS = new Set(["www", "localhost", "app", "admin"])

function getSubdomain(host: string) {
  // host examples:
  // - localhost:3000
  // - app.localhost:3000
  // - kigoo.localhost:3000
  const noPort = host.split(":")[0] // remove :3000
  const parts = noPort.split(".")   // ["app","localhost"]
  if (parts.length <= 1) return null
  return parts[0]
}

export async function middleware(req: NextRequest) {
  const host = req.headers.get("host") || ""
  const subdomain = getSubdomain(host)

  const { pathname, search } = req.nextUrl

  // Ignore Next internal paths & static files
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/robots.txt") ||
    pathname.startsWith("/sitemap.xml") ||
    pathname.match(/\.(.*)$/) // any file extension
  ) {
    return NextResponse.next()
  }

  // 0.a) CSRF protection for custom APIs
  if (pathname.startsWith("/api")) {
    const method = req.method.toUpperCase()
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      const origin = req.headers.get("origin") || ""
      const allowedOrigin = origin && (origin.includes(host) || origin === `https://${host}` || origin === `http://${host}`)
      if (!allowedOrigin && process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "CSRF blocked" }, { status: 403 })
      }
    }
    return NextResponse.next()
  }

  // 0) Dashboard guard for staff
  if (pathname.startsWith("/dashboard")) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
    if (!token) {
      const url = req.nextUrl.clone()
      url.pathname = "/login"
      url.search = ""
      return NextResponse.redirect(url)
    }
    const role = String((token as any).role || "")
    if (role === "TENANT_USER") {
      const allowed =
        pathname.startsWith("/dashboard/products") ||
        pathname.startsWith("/dashboard/orders")
      if (!allowed) {
        const url = req.nextUrl.clone()
        url.pathname = "/dashboard/products"
        url.search = ""
        return NextResponse.redirect(url)
      }
    }

    // idle timeout 2 hours
    const lastActive = req.cookies.get("last_active")?.value
    const now = Date.now()
    if (lastActive) {
      const last = Number(lastActive)
      if (!Number.isNaN(last) && now - last > 2 * 60 * 60 * 1000) {
        const url = req.nextUrl.clone()
        url.pathname = "/login"
        url.search = ""
        const res = NextResponse.redirect(url)
        res.cookies.set("last_active", "", { expires: new Date(0), path: "/" })
        res.cookies.set("next-auth.session-token", "", { expires: new Date(0), path: "/" })
        res.cookies.set("__Secure-next-auth.session-token", "", { expires: new Date(0), path: "/" })
        return res
      }
    }
    const res = NextResponse.next()
    res.cookies.set("last_active", String(now), { path: "/", httpOnly: true })
    return res
  }

  // 1) admin.localhost -> /admin/*
  if (subdomain === "admin") {
    const url = req.nextUrl.clone()
    url.pathname = `/admin${pathname}`
    url.search = search
    return NextResponse.rewrite(url)
  }

  // 2) app.localhost / app.lvh.me -> redirect to /app/*
  //    app.localhost:3000/    -> /app
  //    app.localhost:3000/stores -> /app/stores
  if (subdomain === "app") {
    const url = req.nextUrl.clone()
    if (pathname === "/") {
      url.pathname = "/app"
    } else if (!pathname.startsWith("/app")) {
      url.pathname = `/app${pathname}`
    }
    // if pathname already starts with /app, don't modify it
    return NextResponse.redirect(url)
  }

  // 3) store subdomain -> /storefront/[subdomain]/*
  //    e.g. zaza.localhost:3000/    -> /storefront/zaza
  //         zaza.localhost:3000/product -> /storefront/zaza/product
  if (subdomain && !RESERVED_SUBDOMAINS.has(subdomain)) {
    const url = req.nextUrl.clone()
    url.pathname = `/storefront/${subdomain}${pathname}`
    return NextResponse.rewrite(url)
  }

  // 4) default: landing (localhost)
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
