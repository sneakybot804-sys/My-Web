import type { DemoOrder } from '@/lib/orders';
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, orderPaymentStatus } from '@/lib/tracking';

/** Shows only what the order record holds. No card numbers, UPI ids or security codes are ever stored. */
export default function PaymentCard({ order }: { order: DemoOrder }) {
  const payment = orderPaymentStatus(order);

  return (
    <section className="od-card" aria-labelledby="od-payment-title">
      <h2 id="od-payment-title">Payment Details</h2>
      <dl className="od-list">
        <div><dt>Payment Method</dt><dd>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dd></div>
        <div>
          <dt>Payment Status</dt>
          <dd><span className={`od-pay od-pay-${payment}`}>{PAYMENT_STATUS_LABEL[payment]}</span></dd>
        </div>
        <div>
          <dt>Transaction ID</dt>
          <dd className="od-wrap">{order.transactionId || 'Not available'}</dd>
        </div>
        {order.paidAt && (
          <div><dt>Payment Date</dt><dd>{order.paidAt}</dd></div>
        )}
      </dl>
      {payment === 'demo' && (
        <p className="muted od-note">
          Demo order: no payment was processed, so there is no transaction ID or payment time.
        </p>
      )}
    </section>
  );
}