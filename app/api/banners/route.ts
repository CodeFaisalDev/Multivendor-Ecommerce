import { db } from '@/app/db';
import { banners } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq, asc } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const result = await db.select().from(banners).where(eq(banners.isActive, true)).orderBy(asc(banners.orderIndex));
    return NextResponse.json({ banners: result }, {
      headers: {
        'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400'
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    const body = await req.json();
    const { title, subtitle, imageUrl, linkUrl, isActive, orderIndex } = body;

    if (!title || !subtitle || !imageUrl || !linkUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [newBanner] = await db.insert(banners).values({
      title,
      subtitle,
      imageUrl,
      linkUrl,
      isActive: isActive !== undefined ? !!isActive : true,
      orderIndex: orderIndex !== undefined ? parseInt(orderIndex, 10) : 0,
    }).returning();

    return NextResponse.json({ banner: newBanner }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
