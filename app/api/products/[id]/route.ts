import { db } from '@/app/db';
import { products } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    const [product] = await db.select().from(products).where(eq(products.id, productId));
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product }, {
      headers: {
        'Cache-Control': 's-maxage=60, stale-while-revalidate=300'
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    const { id } = await params;
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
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

    const [existingProduct] = await db.select().from(products).where(eq(products.id, productId));
    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const [updatedProduct] = await db.update(products).set({
      name: name ?? existingProduct.name,
      description: description ?? existingProduct.description,
      price: price ? price.toString() : existingProduct.price,
      compareAtPrice: compareAtPrice !== undefined ? (compareAtPrice ? compareAtPrice.toString() : null) : existingProduct.compareAtPrice,
      costPrice: costPrice !== undefined ? (costPrice ? costPrice.toString() : '0.00') : existingProduct.costPrice,
      discountPercent: discountPercent !== undefined ? parseInt(discountPercent, 10) : existingProduct.discountPercent,
      badge: badge !== undefined ? (badge || null) : existingProduct.badge,
      brand: brand !== undefined ? (brand || null) : existingProduct.brand,
      stock: stock !== undefined ? parseInt(stock, 10) : existingProduct.stock,
      images: images ? (Array.isArray(images) ? images : [images]) : existingProduct.images,
      isFeatured: isFeatured !== undefined ? !!isFeatured : existingProduct.isFeatured,
      category: category ?? existingProduct.category,
      colors: colors ? (Array.isArray(colors) ? colors : [colors]) : existingProduct.colors,
      properties: properties !== undefined ? properties : existingProduct.properties,
      supportsCod: supportsCod !== undefined ? !!supportsCod : existingProduct.supportsCod,
    }).where(eq(products.id, productId)).returning();

    return NextResponse.json({ product: updatedProduct });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    const { id } = await params;
    const productId = parseInt(id, 10);
    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    const [existingProduct] = await db.select().from(products).where(eq(products.id, productId));
    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await db.delete(products).where(eq(products.id, productId));

    return NextResponse.json({ message: 'Product deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
