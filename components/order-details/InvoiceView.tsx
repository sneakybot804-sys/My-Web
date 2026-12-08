'use client';

import './invoice.css';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Printer } from 'lucide-react';
import { formatPrice } from '@/data/products';
import { formatOrderDate } from '@/lib/delivery';
import { getOrder, type DemoOrder } from '@/lib/orders';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, orderPaymentStatus } from '@/lib/tracking';

interface State {
  ready: boolean;
  order?: DemoOrder;
}

/**
 * A real printable invoice built from the saved order. There is no PDF service, so Save as PDF in the
 * browser's print dialog produces the file. It is clearly marked as a demo invoice, not a tax invoice.
 */
export default function InvoiceView({ orderId, autoPrint }: { orderId: string; autoPrint: boolean }) {
  const [state, setState] = useState<State>({ ready: false });

  useEffect(() => {
    setState({ ready: true, order: getOrder(orderId) });
  }, [orderId]);

  useEffect(() => {
    if (!autoPrint || !state.order) return;
    const t = setTimeout(() => window.print(), 500);
    return () => clearTimeout(t);
  }, [autoPrint, state.order]);

  if (!state.ready) return <div className="iv-page" aria-busy="true" />;

  const order = state.order;
  if (!order) {
    return (
      <div className="iv-page">
        <div className="iv-missing">
          <h1>Invoice not available</h1>
          <p>We could not find this order on this device, so there is nothing to invoice.</p>
          <Link href="/account/orders" className="btn btn-dark">BACK TO MY ORDERS</Link>
        </div>
      </div>
    );
  }

  const { totals, address } = order;
  const payment = orderPaymentStatus(order);

  return (
    <div className="iv-page">
      <div className="iv-actions">
        <Link href={`/account/orders/${encodeURIComponent(order.id)}`} className="btn btn-outline">
          BACK TO ORDER
        </Link>
        <button type="button" className="btn btn-dark" onClick={() => window.print()}>
          <Printer size={15} aria-hidden /> PRINT / SAVE AS PDF
        </button>
      </div>

      <article className="iv-sheet" aria-label={`Invoice for order ${order.id}`}>
        <header className="iv-head">
          <div>
            <p className="iv-brand">VYRO</p>
            <p className="iv-muted">Business details (registered name, address, GSTIN) are not configured yet.</p>
          </div>
          <div className="iv-meta">
            <h1>INVOICE</h1>
            <p>Invoice no. INV-{order.id}</p>
            <p>Order no. {order.id}</p>
            <p>Date: {formatOrderDate(order.createdAt)}</p>
          </div>
        </header>

        {order.demo && (
          <p className="iv-demo">Demo invoice. This order was created on a demo checkout. No payment was taken, and this document is not a tax invoice.</p>
        )}

        <section className="iv-parties">
          <div>
            <h2>Ship to</h2>
            <address>
              <strong>{address.fullName}</strong>
              <span>{address.mobile}</span>
              <span>{address.house}, {address.area}</span>
              {address.landmark && <span>Landmark: {address.landmark}</span>}
              <span>{address.city}, {address.state} {address.pincode}</span>
              <span>India</span>
            </address>
          </div>
          <div>
            <h2>Payment</h2>
            <p>Method: {PAYMENT_METHOD_LABEL[order.paymentMethod]}</p>
            <p>Status: {PAYMENT_STATUS_LABEL[payment]}</p>
            {payment === 'demo' && (
              <p className="muted od-note">
                Demo order: no payment was processed, so there is no transaction ID or payment time.
              </p>
            )}
          </div>
        </section>

        <table className="iv-table">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Qty</th>
              <th scope="col">Unit price</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={`${item.productId}-${item.color}-${item.size ?? 'none'}`}>
                <td>
                  {item.name}
                  <span className="iv-muted"> {item.color}{item.size ? `, size ${item.size}` : ''}</span>
                </td>
                <td>{item.qty}</td>
                <td>{formatPrice(item.price)}</td>
                <td>{formatPrice(item.price * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="iv-totals">
          <div><dt>Subtotal (MRP)</dt><dd>{formatPrice(totals.mrp)}</dd></div>
          <div><dt>Product discount</dt><dd>{totals.productDiscount > 0 ? `−${formatPrice(totals.productDiscount)}` : formatPrice(0)}</dd></div>
          {totals.couponDiscount > 0 && (
            <div><dt>Coupon discount{order.coupon ? ` (${order.coupon.code})` : ''}</dt><dd>−${formatPrice(totals.couponDiscount)}</dd></div>
          )}
          <div><dt>Delivery charges</dt><dd>{totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}</dd></div>
          <div className="iv-grand"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
        </dl>

        <p className="iv-muted iv-foot">Prices are inclusive of all taxes. A tax breakdown is not available for this order.</p>
      </article>
    </div>
  );
}