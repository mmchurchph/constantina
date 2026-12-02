import { clerkMiddleware } from '@clerk/nextjs/server';

/**
 * Runs Clerk on every matched request, so pages and routes can read the
 * signed-in user.
 */
export default clerkMiddleware();

/** Which requests the proxy runs on. */
export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search
    // params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
