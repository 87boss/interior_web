import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token }) => {
      // Only allow if user exists and has ADMIN role
      return !!token && token.role === "ADMIN";
    },
  },
})

export const config = { matcher: ["/admin/:path*"] }
