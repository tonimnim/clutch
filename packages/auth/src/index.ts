import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

import "./types";

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
export { authConfig };
export { hashPassword, verifyPassword } from "./password";
export { signInSchema, signUpSchema, identifierType } from "./validation";
export type { SignInInput, SignUpInput } from "./validation";
