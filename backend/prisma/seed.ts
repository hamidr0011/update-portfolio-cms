import { hashPassword } from "../src/lib/auth.js";
import { prisma } from "../src/lib/prisma.js";

async function main(): Promise<void> {
  const adminEmail = "admin@example.com";
  const plainPassword = "SecurePass123!";

  const existing = await prisma.admin.findUnique({ where: { email: adminEmail } });
  if (existing) {
    console.log("Seed admin already exists");
    return;
  }

  const passwordHash = await hashPassword(plainPassword);
  await prisma.admin.create({
    data: {
      email: adminEmail,
      name: "Portfolio Admin",
      passwordHash,
    },
  });

  console.log("Seeded admin user:", { email: adminEmail, password: plainPassword });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
