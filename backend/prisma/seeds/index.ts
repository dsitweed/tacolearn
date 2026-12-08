import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'generated/prisma/client';

import { importJlptPracticeTests } from './import-jlpt-practice-test';
import { importMyjlptStudy } from './import-myjlpt-study';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

async function main() {
  console.log('Seeding content from scraped sources...\n');

  await importMyjlptStudy(prisma);
  await importJlptPracticeTests(prisma);

  console.log('\nSeeding completed successfully.');
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
