// prisma/seed.ts
import { prisma } from "../src/config/prisma";  
import { Kind, KindValues } from "../src/utils/types";      

const categories: Array<{ name: string; kind: Kind }> = [
  { name: "Food", kind: KindValues.expense },
  { name: "Shopping", kind: KindValues.expense },
  { name: "Transport", kind: KindValues.expense },
  { name: "Health", kind: KindValues.expense },
  { name: "Entertainment", kind: KindValues.expense },
  { name: "Bills", kind: KindValues.expense },
  { name: "Salary", kind: KindValues.income },
  { name: "Freelance", kind: KindValues.income },
  { name: "Investments", kind: KindValues.income },
];

async function main() {
  for (const c of categories) {
    await prisma.category.upsert({
      where: { name_kind: { name: c.name, kind: c.kind } },
      update: {},
      create: c,
    });
  }
  console.log("✅ Global categories seeded");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });