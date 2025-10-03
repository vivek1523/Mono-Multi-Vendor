import { PrismaClient } from "@prisma/client";

declare global {
    namespace globalThis {
        var prismaDB: PrismaClient;
    }
};

const Prisma = new PrismaClient();

if(process.env.NODE_ENV === "production") global.prismaDB = Prisma;

export default Prisma;