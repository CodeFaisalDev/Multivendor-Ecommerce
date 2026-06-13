import { db } from '@/app/db';
import { orders, orderItems, products } from '@/app/db/schema';
import { getCurrentUser } from '@/app/lib/auth';
import { eq, desc } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    // Fetch all orders with their items
    const allOrders = await db.select().from(orders).orderBy(desc(orders.id));
    
    // For each order, fetch items
    const ordersWithItems = [];
    for (const order of allOrders) {
      const items = await db.select({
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
        items: items.map(item => ({
          ...item,
          image: item.productImage && item.productImage.length > 0 ? item.productImage[0] : ''
        }))
      });
    }

    return NextResponse.json({ orders: ordersWithItems });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden. Admin role required.' }, { status: 403 });
    }

    const body = await req.json();
    const { orderId, status, paymentStatus } = body;

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const orderIdInt = parseInt(orderId, 10);
    const [existingOrder] = await db.select().from(orders).where(eq(orders.id, orderIdInt));
    if (!existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const [updatedOrder] = await db.update(orders).set({
      status: status !== undefined ? status : existingOrder.status,
      paymentStatus: paymentStatus !== undefined ? paymentStatus : existingOrder.paymentStatus,
    }).where(eq(orders.id, orderIdInt)).returning();

    return NextResponse.json({ order: updatedOrder });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
