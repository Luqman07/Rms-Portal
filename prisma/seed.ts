import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const classes = [
    { name: "JSS 1" },
    { name: "JSS 2" },
    { name: "JSS 3" },
    { name: "SS 1" },
    { name: "SS 2" },
    { name: "SS 3" },
  ];

  for (const cls of classes) {
    await prisma.class.upsert({
      where: { name: cls.name },
      update: {},
      create: cls,
    });
  }

  console.log("Seeding completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
