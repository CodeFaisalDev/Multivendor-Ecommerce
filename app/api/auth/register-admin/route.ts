import { db } from '@/app/db';
import { users } from '@/app/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { setSessionCookie } from '@/app/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if user already exists
    const [existingUser] = await db.select().from(users).where(eq(users.email, cleanEmail));
    if (existingUser) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [newAdmin] = await db.insert(users).values({
      email: cleanEmail,
      password: hashedPassword,
      role: 'admin',
    }).returning();

    await setSessionCookie({
      id: newAdmin.id,
      email: newAdmin.email,
      role: newAdmin.role,
    });

    return NextResponse.json({
      user: {
        id: newAdmin.id,
        email: newAdmin.email,
        role: newAdmin.role,
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
