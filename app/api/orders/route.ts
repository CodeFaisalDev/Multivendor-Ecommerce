import { db } from '@/app/db';
import { orders, orderItems, products } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq, desc, or } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
    }

    // Fetch user orders (link by user id or by matching email)
    const userOrders = await db
      .select()
      .from(orders)
      .where(
        or(
          eq(orders.userId, user.id),
          eq(orders.email, user.email)
        )
      )
      .orderBy(desc(orders.id));

    // For each order, fetch items joined with products
    const ordersWithItems = [];
    for (const order of userOrders) {
      const items = await db
        .select({
          id: orderItems.id,
          quantity: orderItems.quantity,
          price: orderItems.price,
          productId: orderItems.productId,
          productName: products.name,
          productImage: products.images,
        })
        .from(orderItems)
        .leftJoin(products, eq(orderItems.productId, products.id))
        .where(eq(orderItems.orderId, order.id));

      ordersWithItems.push({
        ...order,
        items: items.map((item) => ({
          ...item,
          image: item.productImage && item.productImage.length > 0 ? item.productImage[0] : '',
        })),
      });
    }

    return NextResponse.json({ orders: ordersWithItems });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
