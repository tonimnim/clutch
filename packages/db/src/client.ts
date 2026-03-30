import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);

export const db = drizzle(client, { schema });

export { eq, and, or, desc, asc, sql, inArray, isNull, isNotNull, gte, lte, count, sum, avg } from "drizzle-orm";
export * from "./schema";
