import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

let prisma: PrismaClient;

const connectionString = process.env.DATABASE_URL;

// Fallback connection string used to prevent build failures when database URL is not available during Next.js build time.
const finalConnectionString = connectionString || "postgresql://dummy:dummy@localhost:5432/dummy";

if (process.env.NODE_ENV === "production") {
  const pool = new Pool({ connectionString: finalConnectionString });
  const adapter = new PrismaPg(pool);
  prisma = new PrismaClient({ adapter });
} else {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not defined in environment variables");
  }
  if (!globalForPrisma.prisma) {
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    globalForPrisma.prisma = new PrismaClient({ adapter });
  }
  prisma = globalForPrisma.prisma;
}

export { prisma };
export default prisma;
