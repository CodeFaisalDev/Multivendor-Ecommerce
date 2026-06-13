import { db } from '@/app/db';
import { orders, orderItems, products } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

interface CartItem {
  id: number;
  quantity: number;
  price: string;
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const { 
      items, 
      email, 
      fullName,
      phone,
      city,
      postalCode,
      shippingAddress, 
      orderNotes,
      paymentMethod,
      totalAmount 
    } = body as {
      items: CartItem[];
      email: string;
      fullName: string;
      phone: string;
      city: string;
      postalCode: string;
      shippingAddress: string;
      orderNotes?: string;
      paymentMethod: string;
      totalAmount: number;
    };

    if (!items || items.length === 0 || !email || !fullName || !phone || !shippingAddress || !totalAmount) {
      return NextResponse.json({ error: 'Missing required order billing details' }, { status: 400 });
    }

    // 1. Create main order record
    const [newOrder] = await db.insert(orders).values({
      userId: user?.id || null, // allow guest checkout
      email: email.toLowerCase().trim(),
      fullName,
      phone,
      city,
      postalCode,
      shippingAddress,
      orderNotes: orderNotes || null,
      paymentMethod: paymentMethod || 'card',
      paymentStatus: paymentMethod === 'cod' ? 'cod_pending' : 'pending',
      status: 'pending',
      totalAmount: totalAmount.toString(),
    }).returning();

    // 2. Create order lines and check stock
    const itemRecords = [];
    for (const item of items) {
      const [productRecord] = await db.select().from(products).where(eq(products.id, item.id));
      if (!productRecord) {
        return NextResponse.json({ error: `Product with ID ${item.id} not found` }, { status: 400 });
      }

      if (productRecord.stock < item.quantity) {
        return NextResponse.json({
          error: `Insufficient stock for product: ${productRecord.name}. Only ${productRecord.stock} items left.`
        }, { status: 400 });
      }

      const [lineItem] = await db.insert(orderItems).values({
        orderId: newOrder.id,
        productId: item.id,
        quantity: item.quantity,
        price: item.price,
      }).returning();

      itemRecords.push(lineItem);
    }

    return NextResponse.json({
      success: true,
      order: newOrder,
      items: itemRecords,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
