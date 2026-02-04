import prisma from "../lib/prisma"

async function main() {
  console.log("Seeding sample organization...")

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: "Sample Organization",
      slug: "sample-organization",
      settings: {},
    },
  })

  console.log("Created org:", org.id)

  // Try to find an Admin role
  const adminRole = await prisma.role.findFirst({ where: { name: "Admin" } })
  let roleId = adminRole?.id

  if (!roleId) {
    const anyRole = await prisma.role.findFirst()
    roleId = anyRole?.id
  }

  if (!roleId) {
    console.warn("No roles found in database; skipping permission assignment.")
    return
  }

  // Find a user to assign (prefer one with existing permissions/admin)
  let user = await prisma.user.findFirst({
    where: {},
  })

  if (!user) {
    console.warn("No users found; create a user manually and then assign permissions for org.")
    return
  }

  // Create permission mapping for this user to the org
  await prisma.permission.create({
    data: {
      userId: user.id,
      systemId: org.id,
      roleId: roleId,
    },
  })

  console.log(`Assigned permission for user ${user.id} to org ${org.id} with role ${roleId}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
