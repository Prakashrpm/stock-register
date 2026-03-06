import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      username: string
      role: "ADMIN" | "STAFF"
    } & DefaultSession["user"]
  }

  interface User {
    username: string
    role: "ADMIN" | "STAFF"
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username: string
    role: "ADMIN" | "STAFF"
    id: string
  }
}
