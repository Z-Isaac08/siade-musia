import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@musia.local" },
    update: {},
    create: {
      email: "admin@musia.local",
      name: "Admin MUSIA",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log("Seed: Created Admin user (admin@musia.local / admin123)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
