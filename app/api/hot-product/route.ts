import { db } from '@/app/db';
import { hotProducts, products } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq, desc } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all') === 'true';

    if (all) {
      // Admin request to list all hot product configurations
      const list = await db
        .select({
          id: hotProducts.id,
          tagline: hotProducts.tagline,
          endTime: hotProducts.endTime,
          isActive: hotProducts.isActive,
          productId: hotProducts.productId,
          productName: products.name,
        })
        .from(hotProducts)
        .innerJoin(products, eq(hotProducts.productId, products.id))
        .orderBy(desc(hotProducts.id));
      return NextResponse.json({ hotProducts: list });
    }

    // Public request to get the active hot product
    const activeHotProduct = await db
      .select({
        id: hotProducts.id,
        tagline: hotProducts.tagline,
        endTime: hotProducts.endTime,
        isActive: hotProducts.isActive,
        product: products,
      })
      .from(hotProducts)
      .innerJoin(products, eq(hotProducts.productId, products.id))
      .where(eq(hotProducts.isActive, true))
      .orderBy(desc(hotProducts.id))
      .limit(1);

    return NextResponse.json({ hotProduct: activeHotProduct[0] || null }, {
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
    const { productId, tagline, endTime, expiresAt, isActive } = body;
    const finalEndTime = endTime || expiresAt;

    if (!productId || !tagline || !finalEndTime) {
      return NextResponse.json({ error: 'Missing required fields (productId, tagline, endTime)' }, { status: 400 });
    }

    // If active, deactivate other hot products to ensure only one is active at a time
    if (isActive !== false) {
      await db.update(hotProducts).set({ isActive: false });
    }

    const [newHotProduct] = await db.insert(hotProducts).values({
      productId: parseInt(productId, 10),
      tagline,
      endTime: new Date(finalEndTime),
      isActive: isActive !== false,
    }).returning();

    return NextResponse.json({ hotProduct: newHotProduct }, { status: 201 });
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

    await db.delete(hotProducts).where(eq(hotProducts.id, parseInt(id, 10)));
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
