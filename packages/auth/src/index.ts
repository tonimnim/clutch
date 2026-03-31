import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

import "./types";

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
export { authConfig };
export { hashPassword, verifyPassword } from "./password";
export { signInSchema, signUpSchema, publicSignUpSchema, identifierType } from "./validation";
export type { SignInInput, SignUpInput, PublicSignUpInput } from "./validation";
export {
  sendVerificationCodeAction,
  verifyEmailAction,
  requestPasswordResetAction,
  resetPasswordAction,
} from "./verification";
export type { VerificationActionState } from "./verification";
