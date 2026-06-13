import { db } from '@/app/db';
import { products } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq, desc, ilike, or, and, gte, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const featuredOnly = searchParams.get('featured') === 'true';
    const searchQuery = searchParams.get('search');
    const brand = searchParams.get('brand');
    const discountOnly = searchParams.get('discount') === 'true';

    let conditions = [];

    if (category && category !== 'All') {
      conditions.push(eq(products.category, category));
    }
    
    if (searchQuery) {
      conditions.push(
        or(
          ilike(products.name, `%${searchQuery}%`),
          ilike(products.description, `%${searchQuery}%`),
          ilike(products.category, `%${searchQuery}%`),
          ilike(products.brand, `%${searchQuery}%`)
        )
      );
    }

    if (brand) {
      conditions.push(eq(products.brand, brand));
    }

    if (discountOnly) {
      conditions.push(sql`${products.discountPercent} > 0`);
    }

    let query = db.select().from(products);
    let result;

    if (conditions.length > 0) {
      result = await query.where(and(...conditions)).orderBy(desc(products.id));
    } else {
      result = await query.orderBy(desc(products.id));
    }

    if (featuredOnly) {
      result = result.filter(p => p.isFeatured);
    }

    return NextResponse.json({ products: result }, {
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
      name, 
      description, 
      price, 
      compareAtPrice,
      costPrice,
      discountPercent,
      badge,
      brand,
      stock, 
      images, 
      isFeatured, 
      category, 
      colors,
      properties,
      supportsCod
    } = body;

    if (!name || !description || !price || stock === undefined || !images || !category || !colors) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [newProduct] = await db.insert(products).values({
      name,
      description,
      price: price.toString(),
      compareAtPrice: compareAtPrice ? compareAtPrice.toString() : null,
      costPrice: costPrice ? costPrice.toString() : '0.00',
      discountPercent: discountPercent ? parseInt(discountPercent, 10) : 0,
      badge: badge || null,
      brand: brand || null,
      stock: parseInt(stock, 10),
      images: Array.isArray(images) ? images : [images],
      isFeatured: !!isFeatured,
      category,
      colors: Array.isArray(colors) ? colors : [colors],
      properties: properties || {},
      rating: '5.0',
      reviewsCount: 0,
      supportsCod: supportsCod !== undefined ? !!supportsCod : true,
    }).returning();

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
