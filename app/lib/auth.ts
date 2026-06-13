import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { db } from '@/app/db';
import { users } from '@/app/db/schema';
import { eq } from 'drizzle-orm';

const JWT_SECRET = process.env.JWT_SECRET || 'gadget-ecomm-secret-key-2026';
const COOKIE_NAME = 'ecomm_session';

export interface JWTPayload {
  id: number;
  email: string;
  role: string;
}

export async function signToken(payload: JWTPayload): Promise<string> {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

export async function getCurrentUser(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(COOKIE_NAME)?.value;
  if (!sessionToken) return null;
  const decoded = await verifyToken(sessionToken);
  if (!decoded) return null;
  
  try {
    const [dbUser] = await db.select().from(users).where(eq(users.id, decoded.id));
    if (!dbUser) return null;
    return {
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role,
    };
  } catch (error) {
    return null;
  }
}

export async function setSessionCookie(payload: JWTPayload) {
  const token = await signToken(payload);
  const cookieStore = await cookies();
  cookieStore.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
