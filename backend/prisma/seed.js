import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@bncc.net" },
    update: {},
    create: { name: "Admin BNCC", email: "admin@bncc.net", password, role: "ADMIN" },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@bncc.net" },
    update: {},
    create: { name: "Regular User", email: "user@bncc.net", password, role: "USER" },
  });

  const count = await prisma.feedback.count({ where: { userId: user.id } });
  if (count === 0) {
    await prisma.feedback.createMany({
      data: [
        {
          name: "Regular User",
          eventName: "Intro to Node.js Workshop",
          rating: 5,
          comment: "Great session, clear examples.",
          status: "open",
          userId: user.id,
        },
        {
          name: "Regular User",
          eventName: "React Fundamentals Class",
          rating: 4,
          comment: "Good pace, wanted more hands-on time.",
          status: "resolved",
          userId: user.id,
        },
      ],
    });
  }

  console.log("Seed complete.");
  console.log("  Admin: admin@bncc.net / password123");
  console.log("  User:  user@bncc.net  / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
