'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Copy, Plus, Star } from 'lucide-react';
import { allSubscribers, deleteEntry, saveEntry } from '@/app/admin/collectionActions';
import { paletteVars } from '@/components/home/palette';
import { formatMoney } from '@/lib/cart/pricing';
import { toneAt } from '@/lib/tones';
import { Entry, Field, Kind, Values, infoOf } from './collections';
import { Drawer, Head, Labeled, Pager, Problem, Remove, Switch, Tools, When, dayText, say, useAct } from './kit';

interface CollectionProps {
  kind: Kind;
  entries: Entry[];
  total: number;
  page: number;
  size: number;
  search: string;
  /** For fields that name a product. */
  products: [string, string][];
  /** The member who is logged in. */
  me: string;
}

export function Collection({ kind, entries, total, page, size, search, products, me }: CollectionProps) {
  const info = infoOf(kind);
  const [open, setOpen] = useState<Entry | 'new'>();
  const List = LISTS[kind];

  return (
    <div className="desk-page">
      <Head title={info.title} count={String(total)}>
        {kind === 'subscribers' && total > 0 && <CopyEmails />}
        {!info.noAdd && (
          <button type="button" className="desk-button" onClick={() => setOpen('new')}>
            <Plus size={20} aria-hidden="true" />
            Add a {info.one}
          </button>
        )}
      </Head>
      <Tools placeholder={`Search ${info.title.toLowerCase()}`} />
      {entries.length ? <List entries={entries} open={setOpen} me={me} /> : <p className="desk-empty">{search ? `Nothing found for "${search}".` : info.empty}</p>}
      <Pager page={page} total={total} size={size} />
      {open && <EntryDrawer kind={kind} entry={open === 'new' ? undefined : open} products={products} self={open !== 'new' && open.id === me} onClose={() => setOpen(undefined)} />}
    </div>
  );
}

function CopyEmails() {
  const { run, pending, error } = useAct();
  return (
    <>
      <Problem>{error}</Problem>
      <button
        type="button"
        className="desk-button"
        disabled={pending}
        onClick={() =>
          run(async () => {
            const emails = await allSubscribers();
            await navigator.clipboard.writeText(emails.join(', '));
            say(`${emails.length} addresses copied`);
            return {};
          })
        }
      >
        <Copy size={19} aria-hidden="true" />
        Copy all addresses
      </button>
    </>
  );
}

/* ---------- One look per list ---------- */

type ListProps = { entries: Entry[]; open: (entry: Entry) => void; me: string };
const show = (value: Entry[string]) => String(value ?? '');

const Stars = ({ rating }: { rating: number }) => (
  <span className="desk-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star key={n} size={18} strokeWidth={0} data-on={n <= rating} aria-hidden="true" />
    ))}
  </span>
);

const LISTS: Record<Kind, React.FC<ListProps>> = {
  categories: ({ entries, open }) => (
    <ul className="desk-words">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button type="button" onClick={() => open(entry)}>
            {show(entry.name)}
            <span>
              {show(entry.products)} {entry.products === 1 ? 'product' : 'products'}
            </span>
          </button>
        </li>
      ))}
    </ul>
  ),
  coupons: ({ entries, open }) => (
    <ul className="desk-coupons">
      {entries.map((entry) => {
        const works = entry.active && !entry.ended;
        return (
          <li key={entry.id}>
            <button type="button" className="desk-coupon" data-works={works} onClick={() => open(entry)}>
              <span className="desk-coupon-percent">
                {show(entry.percent)}
                <i>%</i>
              </span>
              <span className="desk-coupon-text">
                <b>{show(entry.code)}</b>
                <span>{!entry.active ? 'Switched off' : entry.ended ? 'Ended' : entry.ends_on ? `Until ${dayText(show(entry.ends_on))}` : 'No end date'}</span>
                <span>
                  Used {show(entry.used)}
                  {entry.max_uses ? ` of ${entry.max_uses}` : ''} {entry.used === 1 && !entry.max_uses ? 'time' : 'times'}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  ),
  customers: ({ entries, open }) => (
    <table className="desk-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Contact</th>
          <th>City</th>
          <th>Since</th>
          <th className="text-right">Orders</th>
          <th className="text-right">Spent</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id} onClick={() => open(entry)}>
            <td className="desk-main">
              <button type="button">
                {show(entry.first_name)} {show(entry.last_name)}
              </button>
            </td>
            <td>
              {show(entry.email)}
              <small>{show(entry.phone)}</small>
            </td>
            <td>{show(entry.city)}</td>
            <td>
              <When value={show(entry.created_at)} />
            </td>
            <td className="desk-number">{show(entry.orders)}</td>
            <td className="desk-number">{formatMoney(Number(entry.spent))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  reviews: ({ entries, open }) => (
    <ul className="desk-quotes">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button type="button" onClick={() => open(entry)}>
            <Stars rating={Number(entry.rating)} />
            <span className="desk-quote">{show(entry.quote)}</span>
            <span>
              <b>{show(entry.name)}</b>
              <small>
                {[entry.on_home && 'Home page', entry.page && `${entry.page} page`].filter(Boolean).join(', ') || 'Not shown anywhere'}, {dayText(show(entry.written_on))}
              </small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  ),
  faqs: ({ entries, open }) => (
    <ul className="desk-lines">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button type="button" onClick={() => open(entry)}>
            <b>{show(entry.question)}</b>
            <span>{show(entry.answer)}</span>
          </button>
        </li>
      ))}
    </ul>
  ),
  banners: ({ entries, open }) => (
    <ul className="desk-banners">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button type="button" onClick={() => open(entry)}>
            <span className="palette desk-banner" style={paletteVars(toneAt(Number(entry.tone)))}>
              {show(entry.message)}
              {entry.link_label && <u>{show(entry.link_label)}</u>}
            </span>
            <span className="desk-banner-info">
              <b>{entry.showing ? 'On the shop now' : entry.active ? 'Waiting' : 'Switched off'}</b>
              {(entry.starts_on || entry.ends_on) && (
                <span>
                  {entry.starts_on && `from ${dayText(show(entry.starts_on))} `}
                  {entry.ends_on && `until ${dayText(show(entry.ends_on))}`}
                </span>
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  ),
  members: ({ entries, open, me }) => (
    <table className="desk-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Since</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id} onClick={() => open(entry)}>
            <td className="desk-main">
              <button type="button">
                {show(entry.name)}
                {entry.id === me && ' (you)'}
              </button>
            </td>
            <td>{show(entry.email)}</td>
            <td>{entry.role === 'admin' ? 'Admin' : 'Manager'}</td>
            <td>
              <When value={show(entry.created_at)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
  subscribers: ({ entries, open }) => (
    <table className="desk-table">
      <thead>
        <tr>
          <th>Email</th>
          <th>Signed up</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id} onClick={() => open(entry)}>
            <td className="desk-main">
              <button type="button">{show(entry.email)}</button>
            </td>
            <td>
              <When value={show(entry.created_at)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

/* ---------- The form ---------- */

const startOf = (field: Field, entry?: Entry): string | boolean => {
  if (field.type === 'switch') return entry ? entry[field.name] === true : field.start === true;
  return entry ? show(entry[field.name]) : String(field.start ?? '');
};

function EntryDrawer({ kind, entry, products, self, onClose }: { kind: Kind; entry?: Entry; products: [string, string][]; self: boolean; onClose: () => void }) {
  const info = infoOf(kind);
  const { run, pending, error } = useAct();
  const [values, setValues] = useState<Values>(() => Object.fromEntries(info.fields.map((field) => [field.name, startOf(field, entry)])));
  const set = (name: string, value: string | boolean) => setValues((now) => ({ ...now, [name]: value }));

  return (
    <Drawer title={entry ? `${info.fields.length ? 'Change' : 'Show'} the ${info.one}` : `Add a ${info.one}`} onClose={onClose}>
      {kind === 'customers' && entry && (
        <p className="desk-callout">
          {show(entry.orders)} {entry.orders === 1 ? 'order' : 'orders'}, {formatMoney(Number(entry.spent))} spent.{' '}
          {Number(entry.orders) > 0 && <Link href={`/admin/orders?q=${encodeURIComponent(show(entry.email))}`}>See the orders</Link>}
        </p>
      )}
      {kind === 'subscribers' && entry && (
        <dl className="desk-facts">
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${encodeURIComponent(show(entry.email))}`}>{show(entry.email)}</a>
            </dd>
          </div>
          <div>
            <dt>Signed up</dt>
            <dd>
              <When value={show(entry.created_at)} options={{ dateStyle: 'medium', timeStyle: 'short' }} />
            </dd>
          </div>
        </dl>
      )}
      {info.fields.length > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () => saveEntry(kind, entry?.id ?? null, values),
              () => {
                onClose();
                say('Saved');
              }
            );
          }}
        >
          <div className="desk-fields">
            {info.fields.map((field) => (
              <FieldInput key={field.name} field={field} value={values[field.name]} products={products} isNew={!entry} onChange={(value) => set(field.name, value)} />
            ))}
          </div>
          <Problem>{error}</Problem>
          <button type="submit" className="desk-button mt-7" disabled={pending}>
            {pending ? 'Saving...' : 'Save'}
          </button>
        </form>
      )}
      {entry && !self && (
        <div className="desk-end">
          <Remove
            question={`Delete this ${info.one} for good?${kind === 'customers' ? ' The orders stay.' : ''}`}
            pending={pending}
            onRemove={() =>
              run(
                () => deleteEntry(kind, entry.id),
                () => {
                  onClose();
                  say('Deleted');
                }
              )
            }
          />
        </div>
      )}
      {!info.fields.length && <Problem>{error}</Problem>}
    </Drawer>
  );
}

function FieldInput({ field, value, products, isNew, onChange }: { field: Field; value: string | boolean; products: [string, string][]; isNew: boolean; onChange: (value: string | boolean) => void }) {
  const { name, label, type, hint, half, max, min, options, upper } = field;
  if (type === 'switch') return <Switch label={label} hint={hint} checked={value === true} onChange={onChange} />;
  const required = field.required || (type === 'password' && isNew);
  const shared = { name, required, value: String(value), onChange: (e: { target: { value: string } }) => onChange(upper ? e.target.value.toUpperCase() : e.target.value) };
  return (
    <Labeled label={label} hint={hint} half={half} swatch={name === 'tone' ? toneAt(Number(value)).light[0] : undefined}>
      {type === 'area' ? (
        <textarea {...shared} rows={6} maxLength={max} />
      ) : type === 'select' ? (
        <select {...shared}>
          {options === 'products' && <option value="">No product page</option>}
          {(options === 'products' ? products : options)?.map(([option, text]) => (
            <option key={option} value={option}>
              {text}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          type={type === 'link' ? 'text' : type}
          {...(type === 'number' || type === 'date' ? { min, max } : { maxLength: max })}
          {...(type === 'password' && { minLength: 10, autoComplete: 'new-password' })}
        />
      )}
    </Labeled>
  );
}
