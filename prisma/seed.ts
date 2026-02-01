import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import fs from "fs"
import path from "path"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Create a test tenant
  const tenant = await prisma.tenant.upsert({
    where: { subdomain: "test-store" },
    update: {},
    create: {
      name: "Test Store",
      subdomain: "test-store",
      email: "test@example.com",
      phone: "+213612345678",
      status: "ACTIVE",
      trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  })

  console.log(`✅ Tenant created: ${tenant.name} (${tenant.subdomain})`)

  // Create a test user
  const hashedPassword = await bcrypt.hash("Password123", 10)
  const user = await prisma.user.upsert({
    where: { email: "test@example.com" },
    update: {
      tenantId: tenant.id,
    },
    create: {
      email: "test@example.com",
      password: hashedPassword,
      firstName: "Test",
      lastName: "User",
      phone: "+213612345678",
      role: "TENANT_ADMIN",
      tenantId: tenant.id,
    },
  })

  console.log(`✅ User created: ${user.firstName} ${user.lastName} (${user.email})`)

  // Create a default store for the tenant
  const store = await prisma.store.upsert({
    where: { subdomain: "test-store" },
    update: {},
    create: {
      name: "Test Store",
      subdomain: "test-store",
      tenantId: tenant.id,
      description: "Test store for development",
      isActive: true,
    },
  })

  console.log(`✅ Store created: ${store.name} (${store.subdomain})`)

  const seedDir = path.join(process.cwd(), "prisma", "seed-data")
  const wilayasPath = path.join(seedDir, "wilayas.json")
  const communesPath = path.join(seedDir, "communes.json")

  if (fs.existsSync(wilayasPath)) {
    const wilayas = JSON.parse(fs.readFileSync(wilayasPath, "utf8"))
    const rows = wilayas.map((w: any) => ({
      code: String(w.code),
      name: w.name,
      nameAr: w.ar_name || null,
      latitude: w.latitude ? Number(w.latitude) : null,
      longitude: w.longitude ? Number(w.longitude) : null,
    }))
    await prisma.wilaya.createMany({ data: rows, skipDuplicates: true })
    console.log(`✅ Wilayas seeded: ${rows.length}`)
  } else {
    console.log("⚠️ Wilayas seed file not found")
  }

  if (fs.existsSync(communesPath)) {
    const wilayaRows = await prisma.wilaya.findMany({
      select: { id: true, code: true },
    })
    const wilayaByCode = new Map(
      wilayaRows.map((w) => [String(w.code), w.id])
    )

    const communes = JSON.parse(fs.readFileSync(communesPath, "utf8"))
    const rows = communes
      .map((c: any) => {
        const wilayaId = wilayaByCode.get(String(c.wilaya_id))
        if (!wilayaId) return null
        return {
          code: String(c.post_code),
          name: c.name,
          nameAr: c.ar_name || null,
          wilayaId,
          latitude: c.latitude ? Number(c.latitude) : null,
          longitude: c.longitude ? Number(c.longitude) : null,
          postalCode: String(c.post_code),
        }
      })
      .filter(Boolean) as {
      code: string
      name: string
      nameAr: string | null
      wilayaId: number
      latitude: number | null
      longitude: number | null
      postalCode: string
    }[]

    // upsert in batches to fix wrong wilaya links without deleting existing orders
    const chunkSize = 200
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize)
      await Promise.all(
        chunk.map((row) =>
          prisma.commune.upsert({
            where: { code: row.code },
            update: row,
            create: row,
          })
        )
      )
    }
    console.log(`✅ Communes seeded (upsert): ${rows.length}`)
  } else {
    console.log("⚠️ Communes seed file not found")
  }

  console.log("🎉 Seeding completed!")
  console.log("\n📝 Test credentials:")
  console.log(`  Email: test@example.com`)
  console.log(`  Password: Password123`)
  console.log(`  Dashboard: http://app.lvh.me:3000/`)
  console.log(`  Store: http://test-store.lvh.me:3000/`)
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
