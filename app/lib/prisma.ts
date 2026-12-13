import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
declare global {
  var prisma: PrismaClient | undefined;
}
export const prisma =
  global.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      // Each serverless instance has its own pool. Keep it small and release idle clients.
      max: 2,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      allowExitOnIdle: true,
    }),
  });
global.prisma = prisma;
