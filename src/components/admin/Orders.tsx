'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Check, Download, Printer } from 'lucide-react';
import { deleteOrder, setOrderCancelled, setOrderNote, setOrderPaid, setOrderStep } from '@/app/admin/orderActions';
import { ORDER_STEPS } from '@/lib/cart/orders';
import { PAYMENTS, SHIPPING, TAX_LABEL, formatMoney } from '@/lib/cart/pricing';
import type { DeskOrder } from '@/lib/desk/orders';
import { DAY_AND_TIME, Drawer, Head, Pager, Problem, Remove, Switch, Tools, When, say, useAct } from './kit';

interface OrdersProps {
  orders: DeskOrder[];
  count: number;
  sales: number;
  unpaid: number;
  cancelled: number;
  page: number;
  size: number;
  shows: Record<string, string>;
}

export function Orders({ orders, count, sales, unpaid, cancelled, page, size, shows }: OrdersProps) {
  const params = useSearchParams();
  const [openRow, setOpenRow] = useState<DeskOrder>();
  // The order as the server knows it now, after a change
  const open = openRow && (orders.find(({ row }) => row === openRow.row) ?? openRow);

  return (
    <div className="desk-page">
      <Head title="Orders" count={String(count)}>
        <a href={`/admin/orders/export?${params}`} className="desk-quiet" download>
          <Download size={19} aria-hidden="true" />
          Excel list
        </a>
      </Head>
      <dl className="desk-sums">
        <div>
          <dt>Sales</dt>
          <dd>{formatMoney(sales)}</dd>
        </div>
        <div>
          <dt>Not paid yet</dt>
          <dd>{formatMoney(unpaid)}</dd>
        </div>
        <div>
          <dt>Cancelled</dt>
          <dd>{formatMoney(cancelled)}</dd>
        </div>
      </dl>
      <Tools
        placeholder="Number, name, email or phone"
        choices={[
          { name: 'show', label: 'Every status', options: Object.entries(shows) },
          { name: 'payment', label: 'Every payment', options: Object.entries(PAYMENTS) },
        ]}
        days
      />
      {orders.length === 0 ? (
        <p className="desk-empty">{params.size ? 'No orders fit these filters.' : 'No orders yet. They show up here as soon as someone checks out.'}</p>
      ) : (
        <table className="desk-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Placed</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.row} onClick={() => setOpenRow(order)}>
                <td className="desk-main">
                  <button type="button" className="whitespace-nowrap">{order.id}</button>
                </td>
                <td>
                  {order.name}
                  <small>{order.email}</small>
                </td>
                <td>
                  <Status order={order} />
                </td>
                <td>
                  {PAYMENTS[order.payment]}
                  <small>{order.paidAt ? 'Paid' : 'Not paid'}</small>
                </td>
                <td>
                  <When value={order.placedAt} options={DAY_AND_TIME} />
                </td>
                <td className="desk-number">{formatMoney(order.totals.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Pager page={page} total={count} size={size} />
      {open && <OrderDrawer key={open.row} order={open} onClose={() => setOpenRow(undefined)} />}
    </div>
  );
}

function Status({ order }: { order: DeskOrder }) {
  const step = order.steps.length;
  return (
    <span className="desk-status" data-kind={order.cancelledAt ? 'off' : step === ORDER_STEPS.length ? 'done' : 'open'}>
      <span className="desk-steps" aria-hidden="true">
        {ORDER_STEPS.map((name, i) => (
          <i key={name} data-on={!order.cancelledAt && i < step} />
        ))}
      </span>
      {order.cancelledAt ? 'Cancelled' : ORDER_STEPS[step - 1]}
    </span>
  );
}

function OrderDrawer({ order, onClose }: { order: DeskOrder; onClose: () => void }) {
  const { run, pending, error } = useAct();
  const [note, setNote] = useState(order.note);
  const step = order.steps.length;
  const { totals } = order;

  return (
    <Drawer title={order.id} onClose={onClose}>
      <ol className="desk-journey" data-off={Boolean(order.cancelledAt)}>
        {ORDER_STEPS.map((name, i) => (
          <li key={name} data-on={i < step}>
            <span>{i < step && <Check size={17} strokeWidth={3} aria-hidden="true" />}</span>
            <b>{name}</b>
            <small>{order.steps[i] ? <When value={order.steps[i]} options={DAY_AND_TIME} /> : ''}</small>
          </li>
        ))}
      </ol>

      {order.cancelledAt ? (
        <p className="desk-callout">
          Cancelled on <When value={order.cancelledAt} options={DAY_AND_TIME} />. The products are back in the stock.
        </p>
      ) : (
        <div className="desk-row">
          {step < ORDER_STEPS.length && (
            <button type="button" className="desk-button" disabled={pending} onClick={() => run(() => setOrderStep(order.row, step, step + 1), () => say(`${ORDER_STEPS[step]} saved`))}>
              Mark as {ORDER_STEPS[step].replace('Order ', '').toLowerCase()}
            </button>
          )}
          {step > 1 && (
            <button type="button" className="desk-quiet" disabled={pending} onClick={() => run(() => setOrderStep(order.row, step, step - 1))}>
              One step back
            </button>
          )}
        </div>
      )}
      <Problem>{error}</Problem>

      <Switch label="Paid" checked={Boolean(order.paidAt)} disabled={pending} onChange={(paid) => run(() => setOrderPaid(order.row, paid))} />

      <h3 className="desk-subtitle">Products</h3>
      <ul className="desk-items">
        {order.items.map(({ product, quantity, selectedColor }) => (
          <li key={`${product.slug} ${selectedColor}`}>
            <span className="desk-thumb">
              <Image src={product.thumbnail} alt="" fill sizes="64px" className="object-contain" />
            </span>
            <span>
              {product.name}
              <small>
                {quantity} x {formatMoney(product.price)}
                {selectedColor && `, ${selectedColor}`}
              </small>
            </span>
            <b>{formatMoney(product.price * quantity)}</b>
          </li>
        ))}
      </ul>
      <dl className="desk-totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && (
          <div>
            <dt>
              Coupon {order.coupon} ({totals.percent}%)
            </dt>
            <dd>-{formatMoney(totals.discount)}</dd>
          </div>
        )}
        <div>
          <dt>{SHIPPING[order.shipping].label}</dt>
          <dd>{totals.shipping ? formatMoney(totals.shipping) : 'Free'}</dd>
        </div>
        <div>
          <dt>{TAX_LABEL}</dt>
          <dd>{formatMoney(totals.tax)}</dd>
        </div>
        <div className="desk-total">
          <dt>Total</dt>
          <dd>{formatMoney(totals.total)}</dd>
        </div>
      </dl>

      <h3 className="desk-subtitle">Customer</h3>
      <dl className="desk-facts">
        <div>
          <dt>Name</dt>
          <dd>{order.name}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>
            <a href={`tel:${order.phone.replace(/[^\d+]/g, '')}`}>{order.phone}</a>
          </dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${encodeURIComponent(order.email)}?subject=${encodeURIComponent(`Your Rafzo order ${order.id}`)}`}>{order.email}</a>
          </dd>
        </div>
        <div>
          <dt>Payment</dt>
          <dd>{PAYMENTS[order.payment]}</dd>
        </div>
        <div className="desk-facts-wide">
          <dt>Delivery address</dt>
          <dd>{order.address}</dd>
        </div>
      </dl>

      <label className="desk-field mt-9">
        <span>Note for the team</span>
        <textarea rows={3} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} />
      </label>
      {note !== order.note && (
        <button type="button" className="desk-button mt-3" disabled={pending} onClick={() => run(() => setOrderNote(order.row, note), () => say('Note saved'))}>
          Save the note
        </button>
      )}

      <div className="desk-end">
        <button type="button" className="desk-quiet" onClick={() => window.print()}>
          <Printer size={19} aria-hidden="true" />
          Packing slip
        </button>
        {order.cancelledAt ? (
          <button type="button" className="desk-quiet" disabled={pending} onClick={() => run(() => setOrderCancelled(order.row, false), () => say('The order is open again'))}>
            Open again
          </button>
        ) : (
          <Remove
            label="Cancel order"
            question="The products go back into the stock, and the customer sees the order as cancelled."
            pending={pending}
            onRemove={() => run(() => setOrderCancelled(order.row, true), () => say('The order is cancelled'))}
          />
        )}
        <Remove
          question="The order is gone for good, for the customer too. Cancel it instead to keep it on record."
          pending={pending}
          onRemove={() =>
            run(
              () => deleteOrder(order.row),
              () => {
                onClose();
                say('The order is deleted');
              }
            )
          }
        />
      </div>
      <Slip order={order} />
    </Drawer>
  );
}

/** Only on paper. The rest of the page does not print while this is there. */
function Slip({ order }: { order: DeskOrder }) {
  return createPortal(
    <section className="slip" aria-hidden="true">
      <header>
        <h1>Rafzo</h1>
        <p>
          Order {order.id}
          <br />
          <When value={order.placedAt} />
        </p>
      </header>
      <div className="slip-address">
        <p>
          <b>{order.name}</b>
          <br />
          {order.address}
          <br />
          {order.phone}
        </p>
        <p>
          {SHIPPING[order.shipping].label}
          <br />
          {PAYMENTS[order.payment]}, {order.paidAt ? 'paid' : `to collect: ${formatMoney(order.totals.total)}`}
        </p>
      </div>
      <table>
        <thead>
          <tr>
            <th>Quantity</th>
            <th>Product</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map(({ product, quantity, selectedColor }) => (
            <tr key={`${product.slug} ${selectedColor}`}>
              <td>{quantity}</td>
              <td>
                {product.name}
                {selectedColor && `, ${selectedColor}`}
              </td>
              <td>{formatMoney(product.price * quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="slip-total">Total {formatMoney(order.totals.total)}</p>
    </section>,
    document.body
  );
}
