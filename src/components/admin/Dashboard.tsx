'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FilePlus2, ImageUp, PackagePlus, TicketPercent } from 'lucide-react';
import { ORDER_STEPS } from '@/lib/cart/orders';
import { formatMoney } from '@/lib/cart/pricing';
import type { Activity, Day, Overview } from '@/lib/desk/overview';
import { DAY_AND_TIME, When } from './kit';
import { SECTIONS } from './sections';

const QUICK = [
  { href: '/admin/products/new', label: 'Add a product', icon: PackagePlus },
  { href: '/admin/blog/new', label: 'Write an article', icon: FilePlus2 },
  { href: '/admin/coupons', label: 'Make a coupon', icon: TicketPercent },
  { href: '/admin/media', label: 'Upload pictures', icon: ImageUp },
];

export function Dashboard({ name, today, waiting, data }: { name: string; today: string; waiting: { orders: number; messages: number }; data: Overview }) {
  const month = data.days.reduce((sum, { total }) => sum + total, 0);
  const change = data.before ? Math.round((month / data.before - 1) * 100) : null;
  const tasks = [
    waiting.orders && { href: '/admin/orders?show=open', text: `${waiting.orders} ${waiting.orders === 1 ? 'order' : 'orders'} to send` },
    waiting.messages && { href: '/admin/messages?show=new', text: `${waiting.messages} new ${waiting.messages === 1 ? 'message' : 'messages'}` },
  ].filter((task) => task !== 0);

  return (
    <div className="desk-page">
      <header className="desk-welcome">
        <p>{today}</p>
        <h1 className="desk-title">Hello, {name}</h1>
        <p className="desk-tasks">
          {tasks.length
            ? tasks.map(({ href, text }) => (
                <Link key={href} href={href}>
                  {text}
                  <ArrowUpRight size={22} aria-hidden="true" />
                </Link>
              ))
            : 'Nothing is waiting. Every order is sent and every message is read.'}
        </p>
      </header>

      <Sales days={data.days} month={month} change={change} />

      <dl className="desk-sums">
        <div>
          <dt>Sales since the start</dt>
          <dd>{formatMoney(data.sales)}</dd>
        </div>
        <div>
          <dt>Orders</dt>
          <dd>{data.orders}</dd>
        </div>
        <div>
          <dt>Customers</dt>
          <dd>{data.customers}</dd>
          {data.newcustomers > 0 && <dd className="desk-sums-note">{data.newcustomers} new in 30 days</dd>}
        </div>
        <div>
          <dt>Products in the shop</dt>
          <dd>{data.products}</dd>
        </div>
        <div>
          <dt>Newsletter readers</dt>
          <dd>{data.subscribers}</dd>
        </div>
      </dl>

      <nav className="desk-quick" aria-label="Quick actions">
        {QUICK.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}>
            <Icon size={25} strokeWidth={1.8} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="desk-pair">
        <section>
          <h2>Latest orders</h2>
          {data.recent.length === 0 && <p className="desk-lead">No orders yet.</p>}
          <ul className="desk-short">
            {data.recent.map((order) => (
              <li key={order.number}>
                <Link href={`/admin/orders?q=${order.number}`}>
                  <span>
                    {order.name}
                    <small>
                      {ORDER_STEPS[order.step - 1]}, <When value={order.at} options={DAY_AND_TIME} />
                    </small>
                  </span>
                  <b>{formatMoney(order.total)}</b>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Running out</h2>
          {data.low.length === 0 && <p className="desk-lead">Every product has more than 5 in stock.</p>}
          <ul className="desk-short">
            {data.low.map(({ id, name: product, stock }) => (
              <li key={id}>
                <Link href={`/admin/products/${id}`}>
                  <span>{product}</span>
                  <b>{stock === 0 ? 'Sold out' : `${stock} left`}</b>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Sold most in 30 days</h2>
          {data.best.length === 0 && <p className="desk-lead">Nothing sold yet.</p>}
          <ul className="desk-short">
            {data.best.map(({ name: product, sold }) => (
              <li key={product}>
                <span>{product}</span>
                <b>{sold}</b>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Last changes</h2>
          {data.activity.length === 0 && <p className="desk-lead">No changes yet.</p>}
          <ActivityList entries={data.activity} />
        </section>
      </div>
    </div>
  );
}

/** Rounds up to 1, 2, 2.5 or 5 times a power of ten, so the lines of the chart stand at plain numbers. */
function niceMax(value: number) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5, 10].find((step) => step * power >= value) ?? 10) * power;
}
const short = (day: string) => new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const axis = (value: number) => (value >= 1000 ? `$${value / 1000}k` : `$${value}`);

function Sales({ days, month, change }: { days: Day[]; month: number; change: number | null }) {
  const [pointed, setPointed] = useState<number>();
  const [table, setTable] = useState(false);
  const top = niceMax(Math.max(...days.map(({ total }) => total)));
  const shown = pointed === undefined ? undefined : days[pointed];

  return (
    <section className="desk-sales" aria-labelledby="sales-title">
      <div className="desk-sales-head">
        <div>
          <h2 id="sales-title">Sales in 30 days</h2>
          <p className="desk-sales-sum">{formatMoney(month)}</p>
          {change !== null && (
            <p>
              {change >= 0 ? `${change}% more` : `${-change}% less`} than in the 30 days before
            </p>
          )}
        </div>
        <button type="button" className="desk-text-button" aria-pressed={table} onClick={() => setTable(!table)}>
          {table ? 'Show the chart' : 'Show as a table'}
        </button>
      </div>
      {table ? (
        <div className="desk-sales-table" data-lenis-prevent tabIndex={0} role="region" aria-label="Sales per day">
          <table className="desk-table desk-table-plain">
            <thead>
              <tr>
                <th>Day</th>
                <th className="text-right">Orders</th>
                <th className="text-right">Sales</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map(({ day, orders, total }) => (
                <tr key={day}>
                  <td>{short(day)}</td>
                  <td className="desk-number">{orders}</td>
                  <td className="desk-number">{formatMoney(total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="desk-chart" onPointerLeave={() => setPointed(undefined)}>
          <div className="desk-chart-lines" aria-hidden="true">
            {[top, top / 2, 0].map((value) => (
              <span key={value}>{axis(value)}</span>
            ))}
          </div>
          <div className="desk-chart-bars">
            {days.map(({ day, total, orders }, i) => (
              <button
                key={day}
                type="button"
                aria-label={`${short(day)}: ${formatMoney(total)}, ${orders} ${orders === 1 ? 'order' : 'orders'}`}
                data-on={pointed === i}
                onPointerEnter={() => setPointed(i)}
                onFocus={() => setPointed(i)}
                onBlur={() => setPointed(undefined)}
              >
                <i style={{ height: `${(total / top) * 100}%` }} />
              </button>
            ))}
            {shown && pointed !== undefined && (
              <p className="desk-chart-tip" style={{ left: `${((pointed + 0.5) / days.length) * 100}%` }} data-side={pointed < 4 ? 'left' : pointed > days.length - 5 ? 'right' : undefined} aria-hidden="true">
                <b>{formatMoney(shown.total)}</b>
                {short(shown.day)}, {shown.orders} {shown.orders === 1 ? 'order' : 'orders'}
              </p>
            )}
          </div>
          <div className="desk-chart-days" aria-hidden="true">
            {[0, 10, 20, 29].map((i) => (
              <span key={i} style={{ left: `${((i + 0.5) / days.length) * 100}%` }}>
                {i === 29 ? 'Today' : short(days[i].day)}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

const GONE = /^Deleted|: deleted$/;
/** Where a change can be looked at. */
function placeOf({ kind, item, action }: Activity) {
  if (GONE.test(action)) return undefined;
  if (kind === 'product') return `/admin/products/${item}`;
  if (kind === 'posts') return `/admin/blog/${item}`;
  if (kind === 'orders') return `/admin/orders?q=${action.split(':')[0]}`;
  return SECTIONS.find(({ href }) => href === `/admin/${kind}`)?.href;
}

export function ActivityList({ entries }: { entries: Activity[] }) {
  return (
    <ul className="desk-short">
      {entries.map((entry) => {
        const place = placeOf(entry);
        const text = (
          <span>
            {entry.action}
            <small>
              {entry.member}, <When value={entry.at} options={DAY_AND_TIME} />
            </small>
          </span>
        );
        return <li key={entry.id}>{place ? <Link href={place}>{text}</Link> : text}</li>;
      })}
    </ul>
  );
}
