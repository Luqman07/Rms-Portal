import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("Fixing students missing status...");

  // Fix missing status field entirely
  const addedStatus = await prisma.student.updateMany({
    where: {
      status: undefined, // includes missing or null (Mongo quirk)
    },
    data: {
      status: "Active",
    },
  });

  console.log(`Updated ${addedStatus.count} students.`);
}

main()
  .then(() => {
    console.log("Done!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Error:", err);
    process.exit(1);
  });
