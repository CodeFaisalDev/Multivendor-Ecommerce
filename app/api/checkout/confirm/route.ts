import { db } from '@/app/db';
import { orders, orderItems, products } from '@/app/db/schema';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const orderIdInt = parseInt(orderId, 10);
    if (isNaN(orderIdInt)) {
      return NextResponse.json({ error: 'Invalid Order ID' }, { status: 400 });
    }

    // 1. Fetch current order
    const [order] = await db.select().from(orders).where(eq(orders.id, orderIdInt));
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.paymentStatus === 'paid') {
      return NextResponse.json({ success: true, message: 'Order already processed as paid.' });
    }

    // 2. Fetch order items
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderIdInt));

    // 3. Process stock reduction
    for (const item of items) {
      const [productRecord] = await db.select().from(products).where(eq(products.id, item.productId));
      if (productRecord) {
        const newStock = Math.max(0, productRecord.stock - item.quantity);
        await db.update(products).set({ stock: newStock }).where(eq(products.id, item.productId));
      }
    }

    // 4. Update order payment status
    const [updatedOrder] = await db.update(orders).set({
      paymentStatus: 'paid'
    }).where(eq(orders.id, orderIdInt)).returning();

    return NextResponse.json({
      success: true,
      order: updatedOrder,
      message: 'Payment confirmed successfully. Stock levels updated.'
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
