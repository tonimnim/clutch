import { db, eq, or, users } from "@clutch/db";
import { verifyPassword } from "./password";
import { signInSchema, identifierType } from "./validation";

export async function authorize(
  credentials: Record<string, unknown> | undefined
) {
  if (!credentials) return null;

  const parsed = signInSchema.safeParse(credentials);
  if (!parsed.success) return null;

  const { identifier, password } = parsed.data;
  const type = identifierType(identifier);

  const condition =
    type === "email"
      ? eq(users.email, identifier)
      : eq(users.phone, identifier);

  const [user] = await db
    .select()
    .from(users)
    .where(condition)
    .limit(1);

  if (!user) return null;

  const valid = await verifyPassword(password, user.password);
  if (!valid) return null;

  return {
    isEmailVerified: user.emailVerified,
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
  };
}
