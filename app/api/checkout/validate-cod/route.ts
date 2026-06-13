import { db } from '@/app/db';
import { products, settings } from '@/app/db/schema';
import { inArray, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productIds } = body as { productIds: number[] };

    // 1. Fetch global cod setting
    const [globalCodSetting] = await db
      .select()
      .from(settings)
      .where(eq(settings.key, 'global_cod_enabled'));
    
    const globalCodEnabled = globalCodSetting ? globalCodSetting.value === 'true' : true;

    if (!globalCodEnabled) {
      return NextResponse.json({ globalCodEnabled: false, supportsCod: false });
    }

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json({ globalCodEnabled: true, supportsCod: true });
    }

    // 2. Fetch products details for the items in the cart
    const dbProducts = await db
      .select({
        id: products.id,
        supportsCod: products.supportsCod,
      })
      .from(products)
      .where(inArray(products.id, productIds));

    // Check if any product has supportsCod explicitly set to false
    const supportsCod = dbProducts.every((p) => p.supportsCod !== false);

    return NextResponse.json({
      globalCodEnabled,
      supportsCod,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
