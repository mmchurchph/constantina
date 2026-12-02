import { cookies } from 'next/headers';

import { auth } from '@clerk/nextjs/server';

import { Admin } from '@mmchurchph/core';

import {
  ADMIN_SESSION_DURATION_SECONDS,
  getAdminBySession,
} from '@mmchurchph/services';

// Server only: the token is never readable by client code
const SESSION_COOKIE = 'constantina-session';

/** Stores a new session token in an httpOnly cookie. */
export const setSessionCookie = async (token: string): Promise<void> => {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    maxAge: ADMIN_SESSION_DURATION_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
};

/** Removes the session cookie. */
export const clearSessionCookie = async (): Promise<void> => {
  const cookieStore = await cookies();

  cookieStore.delete(SESSION_COOKIE);
};

/** Reads the session token from the cookie, if there is one. */
export const getSessionToken = async (): Promise<string | null> => {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
};

/**
 * Resolves the signed-in admin from the session cookie. Sessions only work for
 * the Clerk user who started them.
 * @returns The admin, or null if there's no valid session.
 */
export const getSessionAdmin = async (): Promise<Admin | null> => {
  const { userId } = await auth();
  const token = await getSessionToken();

  if (!userId || !token) return null;

  return await getAdminBySession(token, userId);
};
