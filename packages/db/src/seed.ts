import { prisma } from './client.js';
import { seedDatabase } from './seedDatabase.js';

await seedDatabase();
await prisma.$disconnect();
