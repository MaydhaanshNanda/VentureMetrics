// Clerk JWT authentication provider for Convex.
// Set CLERK_JWT_ISSUER_DOMAIN in your Convex Dashboard environment variables:
// Clerk Dashboard → JWT Templates → Convex → Issuer URL
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
