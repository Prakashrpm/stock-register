import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const { pathname } = req.nextUrl

    // Only ADMIN can access /users and /admin routes
    if (
      (pathname.startsWith("/users") || pathname.startsWith("/admin")) &&
      token?.role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/?error=Access+denied", req.url))
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
)

export const config = {
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)"],
}
