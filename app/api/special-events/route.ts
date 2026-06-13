import { db } from '@/app/db';
import { specialEvents } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq, desc } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';

    if (all) {
      // Admin request to list all special events
      const list = await db.select().from(specialEvents).orderBy(desc(specialEvents.id));
      return NextResponse.json({ specialEvents: list });
    }

    // Public request to get the active special event
    const activeEvent = await db
      .select()
      .from(specialEvents)
      .where(eq(specialEvents.isActive, true))
      .orderBy(desc(specialEvents.id))
      .limit(1);

    return NextResponse.json({ specialEvent: activeEvent[0] || null }, {
      headers: {
        'Cache-Control': 's-maxage=60, stale-while-revalidate=300'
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
    const { 
      title, 
      subtitle, 
      description, 
      imageUrl, 
      linkUrl, 
      discountCode, 
      badgeText, 
      isActive, 
      endsAt 
    } = body;

    if (!title || !subtitle || !description || !imageUrl || !linkUrl || !discountCode || !badgeText || !endsAt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // If active, deactivate other special events to ensure only one is active at a time
    if (isActive !== false) {
      await db.update(specialEvents).set({ isActive: false });
    }

    const [newEvent] = await db.insert(specialEvents).values({
      title,
      subtitle,
      description,
      imageUrl,
      linkUrl,
      discountCode,
      badgeText,
      isActive: isActive !== false,
      endsAt: new Date(endsAt),
    }).returning();

    return NextResponse.json({ specialEvent: newEvent }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing id param' }, { status: 400 });
    }

    await db.delete(specialEvents).where(eq(specialEvents.id, parseInt(id, 10)));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
