import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      phone: string;
      email: string;
      name: string;
      emailVerified: boolean;
    };
  }

  interface User {
    role: string;
    phone: string;
    isEmailVerified: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    phone: string;
    emailVerified: boolean;
  }
}
