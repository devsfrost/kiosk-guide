import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const requiredPrismaDelegates = [
  "downloadToken",
  "downloadActivity",
  "charterEdition",
] as const;
const isBrowser = typeof window !== "undefined";

function createPrismaClient() {
  return new PrismaClient();
}

function getMissingPrismaDelegates(client: PrismaClient) {
  return requiredPrismaDelegates.filter((delegate) => !(delegate in client));
}

function getPrismaClient(): PrismaClient {
  const existing = globalForPrisma.prisma;

  if (existing) {
    if (isBrowser || getMissingPrismaDelegates(existing).length === 0) {
      return existing;
    }
    void (existing as PrismaClient).$disconnect();
  }

  const client = createPrismaClient();
  if (!isBrowser) {
    const missingDelegates = getMissingPrismaDelegates(client);
    if (missingDelegates.length > 0) {
      void client.$disconnect();
      throw new Error(
        `Generated Prisma Client is out of date (missing: ${missingDelegates.join(", ")}). ` +
          "Run `npm run db:generate`, then restart the application."
      );
    }
  }

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }
  return client;
}

export const db = getPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
