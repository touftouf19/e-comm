import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import {
  assertNotLocked,
  clearFailedLogin,
  consumeRateLimit,
  getClientIp,
  recordFailedLogin,
  resetRateLimit,
} from "@/lib/auth-security"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email et mot de passe requis")
        }

        const email = String(credentials.email).toLowerCase().trim()
        const ip = req ? getClientIp(req) : "unknown"

        const ipLimit = await consumeRateLimit(ip, "IP")
        if (!ipLimit.ok) {
          throw new Error("Trop de tentatives. Réessayez plus tard.")
        }

        const emailLimit = await consumeRateLimit(email, "EMAIL")
        if (!emailLimit.ok) {
          throw new Error("Trop de tentatives. Réessayez plus tard.")
        }

        const user = await prisma.user.findUnique({
          where: { email },
          include: { tenant: true }
        })

        if (!user || !user.password) {
          await resetRateLimit(ip, "IP")
          throw new Error("Email ou mot de passe incorrect")
        }

        const lock = await assertNotLocked(user.id)
        if (lock.locked) {
          throw new Error("Compte verrouillé. Réessayez plus tard.")
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          await recordFailedLogin(user.id)
          throw new Error("Email ou mot de passe incorrect")
        }

        await clearFailedLogin(user.id)
        await resetRateLimit(ip, "IP")
        await resetRateLimit(email, "EMAIL")

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          role: user.role,
          tenantId: user.tenantId,
          image: user.image,
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.tenantId = user.tenantId
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as any
        session.user.tenantId = token.tenantId as string | null
      }
      return session
    }
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days max
    updateAge: 60 * 60, // rotate every 1 hour
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
}
