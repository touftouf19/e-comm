import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAccessibleStoreIds } from "@/lib/store-access"
import DashboardHeader from "@/components/dashboard/dashboard-header"
import DashboardNav from "@/components/dashboard/dashboard-nav"
import { redirect } from "next/navigation"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  // If not logged, redirect to /login
  if (!session?.user?.tenantId) {
    redirect("/login")
  }

  const allowedStoreIds = await getAccessibleStoreIds(session.user as any)
  const isTenantUser = session.user.role === "TENANT_USER"
  const stores = await prisma.store.findMany({
    where: {
      tenantId: session.user.tenantId,
      ...(isTenantUser ? { id: { in: allowedStoreIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, subdomain: true, isActive: true },
  })

  const baseDomain =
    process.env.NODE_ENV === "development" ? "lvh.me:3000" : "flexdz.com"

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader
        user={session.user}
        stores={stores}
        baseDomain={baseDomain}
      />

      <div className="flex">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <DashboardNav
            user={{ role: session.user.role }}
            stores={stores}
            baseDomain={baseDomain}
          />
        </div>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
