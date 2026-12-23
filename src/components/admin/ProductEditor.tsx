'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { copyProduct, deleteProduct, saveProduct } from '@/app/admin/productActions';
import { Palette, paletteVars, vars } from '@/components/home/palette';
import { ProductPicture } from '@/components/product/ProductPicture';
import { formatMoney } from '@/lib/cart/pricing';
import { CatalogProduct, Seo, productPath } from '@/lib/data/catalog';
import type { Entry } from '@/lib/desk/products';
import { autoSchema } from '@/lib/seo';
import { TONES } from '@/lib/tones';
import { EMPTY_SEO, ProductDraft, SIZES } from './drafts';
import { DAY_AND_TIME, Labeled, Problem, Remove, Switch, When, askBeforeLeaving, say, useAct, useUnsaved } from './kit';
import { PickButton } from './MediaLibrary';

interface EditorProps {
  id: string | null;
  product?: CatalogProduct;
  hidden?: boolean;
  categoryId?: string;
  categories: { id: string; name: string }[];
  history?: Entry[];
  /** The home page needs it, so it can neither be hidden nor deleted. */
  fixed?: boolean;
}

const NEW: ProductDraft = {
  slug: '', name: '', lines: '', label: '', categoryId: '', price: '', oldPrice: '', stock: '10', hidden: false, isNew: true, photo: false, small: false, fade: '',
  sizes: ['Medium'], badges: [], image: '', frame: [1, 0, 0], focus: [50, 50], colors: [], light: TONES[0].light, dark: TONES[0].dark, rating: '', ratingCount: '',
  description: '', highlights: [{ title: '', note: '' }, { title: '', note: '' }, { title: '', note: '' }], specs: [['', '']], gallery: [], video: '', seo: EMPTY_SEO,
};

const toDraft = (p: CatalogProduct, hidden: boolean, categoryId: string): ProductDraft => ({
  ...NEW,
  slug: p.slug, name: p.name, lines: p.lines.join('\n'), label: p.label, categoryId, price: String(p.price), oldPrice: String(p.oldPrice ?? ''), stock: String(p.stock), hidden,
  isNew: p.isNew ?? false, photo: p.photo ?? false, small: p.small ?? false, fade: p.fade ?? '', sizes: p.sizes, badges: p.badges ?? [], image: p.image, frame: p.frame, focus: p.focus,
  colors: p.colors, light: p.light, dark: p.dark, rating: String(p.rating ?? ''), ratingCount: p.ratingCount ?? '', description: p.description, highlights: p.highlights,
  specs: p.specs, gallery: p.gallery ?? [], video: p.video ?? '', seo: { ...EMPTY_SEO, ...p.seo },
});

const replaceAt = <T,>(list: T[], at: number, value: T) => list.map((item, i) => (i === at ? value : item));
const without = <T,>(list: T[], at: number) => list.filter((_, i) => i !== at);

export function ProductEditor({ id, product, hidden = false, categoryId = '', categories, history = [], fixed = false }: EditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => (product ? toDraft(product, hidden, categoryId) : NEW));
  const [saved, setSaved] = useState(draft);
  const { run, pending, error } = useAct();
  const dirty = draft !== saved;
  useUnsaved(dirty);

  const set = (change: Partial<ProductDraft>) => setDraft((now) => ({ ...now, ...change }));
  const setSeo = (change: Partial<Seo>) => setDraft((now) => ({ ...now, seo: { ...now.seo, ...change } }));
  const field = (name: 'slug' | 'name' | 'lines' | 'label' | 'price' | 'oldPrice' | 'stock' | 'rating' | 'ratingCount' | 'description' | 'video' | 'categoryId') => ({
    value: draft[name],
    onChange: (e: { target: { value: string } }) => set({ [name]: e.target.value }),
  });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    run(
      () => saveProduct(id, draft, Number(saved.stock)),
      (answer) => {
        setSaved(draft);
        say('Saved');
        if (id === null) router.replace(`/admin/products/${answer.id}`);
      }
    );
  };

  const looks: CatalogProduct = {
    ...draft, lines: [draft.name], category: '', price: Number(draft.price) || 0, oldPrice: Number(draft.oldPrice) || undefined, stock: Number(draft.stock) || 0,
    fade: draft.fade || undefined, rating: undefined, seo: undefined,
  };
  const ownSchema = Boolean(draft.seo.schema);

  return (
    <form onSubmit={save} className="desk-page desk-editor">
      <Link href="/admin/products" className="desk-back" onNavigate={askBeforeLeaving}>
        <ArrowLeft size={20} aria-hidden="true" />
        Products
      </Link>
      <header className="desk-head">
        <h1 className="desk-title">{draft.name || 'New product'}</h1>
        {id && !saved.hidden && (
          <div className="desk-head-actions">
            <a href={productPath(product?.slug ?? saved.slug)} target="_blank" className="desk-quiet">
              <ExternalLink size={19} aria-hidden="true" />
              See it in the shop
            </a>
          </div>
        )}
      </header>

      <div className="desk-columns">
        <div className="desk-parts">
          <section>
            <h2>Basics</h2>
            <div className="desk-fields">
              <Labeled label="Name">
                <input {...field('name')} required maxLength={80} />
              </Labeled>
              <Labeled label="Category" half>
                <select {...field('categoryId')} required>
                  <option value="">Choose one</option>
                  {categories.map(({ id: value, name }) => (
                    <option key={value} value={value}>
                      {name}
                    </option>
                  ))}
                </select>
              </Labeled>
              <Labeled label="In stock" half hint={draft.stock.trim() === '0' ? 'Shows as out of stock.' : undefined}>
                <input {...field('stock')} type="number" min={0} step={1} required />
              </Labeled>
              <Labeled label="Price in $" half>
                <input {...field('price')} type="number" min={0} step="0.01" required />
              </Labeled>
              <Labeled label="Price before in $" half hint="Shown crossed out. Empty: no discount.">
                <input {...field('oldPrice')} type="number" min={0} step="0.01" />
              </Labeled>
              <Labeled label="Description">
                <textarea {...field('description')} rows={4} required maxLength={2000} />
              </Labeled>
              <Labeled label="Badges" hint="At most three, with a comma between them: 25% OFF, Trending">
                <input
                  defaultValue={draft.badges.join(', ')}
                  maxLength={90}
                  onChange={(e) => set({ badges: e.target.value.split(',').map((badge) => badge.trim()).filter(Boolean) })}
                />
              </Labeled>
              <Switch label="New arrival" hint="Comes first when the shop is sorted by newest." checked={draft.isNew} onChange={(isNew) => set({ isNew })} />
              <Switch
                label="Show in the shop"
                hint={fixed ? 'The home page is designed around this product, so it always shows.' : undefined}
                checked={!draft.hidden}
                disabled={fixed}
                onChange={(on) => set({ hidden: !on })}
              />
            </div>
          </section>

          <section>
            <h2>Picture</h2>
            <div className="desk-row">
              <PickButton label={draft.image ? 'Change the picture' : 'Choose a picture'} onPick={({ src }) => set({ image: src, frame: [1, 0, 0], focus: [50, 50] })} />
            </div>
            <div className="desk-fields mt-6">
              <Labeled label="Kind of picture" half hint="A cutout has no background and stands free.">
                <select value={draft.photo ? 'photo' : 'cutout'} onChange={(e) => set({ photo: e.target.value === 'photo' })}>
                  <option value="cutout">Cutout</option>
                  <option value="photo">Photo in a frame</option>
                </select>
              </Labeled>
              <Labeled label="Soft edge" half hint="For pictures that are cut off at one side.">
                <select value={draft.fade} onChange={(e) => set({ fade: e.target.value as ProductDraft['fade'] })}>
                  <option value="">None</option>
                  <option value="bottom">At the bottom</option>
                  <option value="right">On the right</option>
                </select>
              </Labeled>
              {!draft.photo &&
                (
                  [
                    ['Zoom', 0.4, 3, 0.01],
                    ['Left and right', -50, 50, 0.1],
                    ['Up and down', -50, 50, 0.1],
                  ] as const
                ).map(([label, min, max, step], i) => (
                  <Labeled key={label} label={label}>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={draft.frame[i]}
                      onChange={(e) => set({ frame: replaceAt(draft.frame, i, Number(e.target.value)) as ProductDraft['frame'] })}
                    />
                  </Labeled>
                ))}
              <Switch label="The file is small" hint="Keeps the picture from getting large and blurry." checked={draft.small} onChange={(small) => set({ small })} />
            </div>
          </section>

          <section>
            <h2>Colours of the page</h2>
            <ul className="desk-tones">
              {TONES.map(({ name, light, dark }) => (
                <li key={name}>
                  <button
                    type="button"
                    aria-pressed={light.join() === draft.light.join() && dark.join() === draft.dark.join()}
                    onClick={() => set({ light, dark })}
                    style={vars({ '--a': light[0], '--b': dark[0] })}
                  >
                    <span aria-hidden="true" />
                    {name}
                  </button>
                </li>
              ))}
            </ul>
            <details className="desk-more">
              <summary>Mix your own</summary>
              {(['light', 'dark'] as const).map((theme) => (
                <div key={theme} className="desk-row mt-4">
                  <b className="w-[60px] text-[17px]">{theme === 'light' ? 'Light' : 'Dark'}</b>
                  {['Background', 'Text', 'Accent'].map((label, i) => (
                    <label key={label} className="desk-colour">
                      <input type="color" value={draft[theme][i]} onChange={(e) => set({ [theme]: replaceAt(draft[theme], i, e.target.value) })} />
                      {label}
                    </label>
                  ))}
                </div>
              ))}
            </details>
          </section>

          <section>
            <h2>Colours and sizes to choose</h2>
            <ul className="desk-list">
              {draft.colors.map((colour, i) => (
                <li key={i}>
                  <input type="color" aria-label={`Colour ${i + 1}`} value={colour.hex} onChange={(e) => set({ colors: replaceAt(draft.colors, i, { ...colour, hex: e.target.value }) })} />
                  <input className="desk-input" aria-label={`Name of colour ${i + 1}`} placeholder="Name" required maxLength={40} value={colour.name} onChange={(e) => set({ colors: replaceAt(draft.colors, i, { ...colour, name: e.target.value }) })} />
                  <RemoveRow label={`Remove ${colour.name || 'this colour'}`} onClick={() => set({ colors: without(draft.colors, i) })} />
                </li>
              ))}
            </ul>
            <AddRow label="Add a colour" onClick={() => set({ colors: [...draft.colors, { name: '', hex: '#0582ff' }] })} />
            <fieldset className="desk-checks">
              <legend>Sizes, for the filter of the shop</legend>
              {SIZES.map((size) => (
                <label key={size}>
                  <input
                    type="checkbox"
                    checked={draft.sizes.includes(size)}
                    onChange={(e) => set({ sizes: e.target.checked ? [...draft.sizes, size] : draft.sizes.filter((other) => other !== size) })}
                  />
                  {size}
                </label>
              ))}
            </fieldset>
          </section>

          <section>
            <h2>Three highlights</h2>
            <p className="desk-lead">They appear one after another next to the picture while the visitor scrolls.</p>
            {draft.highlights.map((highlight, i) => (
              <div key={i} className="desk-fields mt-6">
                <Labeled label={`Highlight ${i + 1}`}>
                  <input required maxLength={40} value={highlight.title} onChange={(e) => set({ highlights: replaceAt(draft.highlights, i, { ...highlight, title: e.target.value }) })} />
                </Labeled>
                <Labeled label="One sentence about it">
                  <input required maxLength={200} value={highlight.note} onChange={(e) => set({ highlights: replaceAt(draft.highlights, i, { ...highlight, note: e.target.value }) })} />
                </Labeled>
              </div>
            ))}
          </section>

          <section>
            <h2>Specifications</h2>
            <ul className="desk-list">
              {draft.specs.map(([label, value], i) => (
                <li key={i}>
                  <input className="desk-input" aria-label={`Specification ${i + 1}`} placeholder="Weight" maxLength={60} value={label} onChange={(e) => set({ specs: replaceAt(draft.specs, i, [e.target.value, value]) })} />
                  <input className="desk-input" aria-label={`Value ${i + 1}`} placeholder="1.4 kg" maxLength={200} value={value} onChange={(e) => set({ specs: replaceAt(draft.specs, i, [label, e.target.value]) })} />
                  <RemoveRow label={`Remove ${label || 'this line'}`} onClick={() => set({ specs: without(draft.specs, i) })} />
                </li>
              ))}
            </ul>
            <AddRow label="Add a line" onClick={() => set({ specs: [...draft.specs, ['', '']] })} />
          </section>

          <section>
            <h2>More pictures and video</h2>
            {draft.gallery.length > 0 && (
              <ul className="desk-gallery">
                {draft.gallery.map((picture, i) => (
                  <li key={`${picture.src} ${i}`}>
                    <span>
                      <Image src={picture.src} alt="" fill sizes="160px" className="object-contain" />
                    </span>
                    <input className="desk-input" aria-label={`What picture ${i + 1} shows`} placeholder="What it shows" maxLength={300} value={picture.alt} onChange={(e) => set({ gallery: replaceAt(draft.gallery, i, { ...picture, alt: e.target.value }) })} />
                    <div className="desk-row">
                      <button
                        type="button"
                        className="desk-text-button"
                        onClick={() =>
                          set({
                            image: picture.src,
                            frame: [1, 0, 0],
                            focus: [50, 50],
                            gallery: draft.image ? replaceAt(draft.gallery, i, { src: draft.image, alt: draft.name }) : without(draft.gallery, i),
                          })
                        }
                      >
                        Make main
                      </button>
                      <RemoveRow label={`Remove picture ${i + 1}`} onClick={() => set({ gallery: without(draft.gallery, i) })} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="desk-row mt-5">
              <PickButton label="Add a picture" onPick={(file) => set({ gallery: [...draft.gallery, file] })} />
              <PickButton label="Pick a video" only="video" onPick={({ src }) => set({ video: src })} />
            </div>
            <div className="desk-fields mt-6">
              <Labeled label="Video" hint="From the media library, or a YouTube link.">
                <input {...field('video')} maxLength={400} />
              </Labeled>
            </div>
          </section>

          <section>
            <h2>Name and rating</h2>
            <div className="desk-fields">
              <Labeled label="Name in large type" half hint="One line per row. Empty: made from the name.">
                <textarea {...field('lines')} rows={2} maxLength={160} />
              </Labeled>
              <Labeled label="Short name" half hint="Used where the full name does not fit.">
                <input {...field('label')} maxLength={40} />
              </Labeled>
              <Labeled label="Rating from 1 to 5" half hint="Empty: no stars on the page.">
                <input {...field('rating')} type="number" min={1} max={5} step="0.1" />
              </Labeled>
              <Labeled label="Number of ratings" half>
                <input {...field('ratingCount')} maxLength={20} />
              </Labeled>
            </div>
          </section>

          <section>
            <h2>Search engines</h2>
            <div className="desk-found" aria-label="Preview">
              <span>rafzo / products / {draft.slug || 'address'}</span>
              <b>{draft.seo.title || `${draft.name || 'Name'} | Rafzo`}</b>
              <p>{draft.seo.description || draft.description || 'Description'}</p>
            </div>
            <div className="desk-fields mt-6">
              <Labeled label="Address" hint={fixed ? 'The home page links to this address, so it stays.' : 'Letters, numbers and dashes. Empty: made from the name. Old links stop working when it changes.'}>
                <input {...field('slug')} maxLength={80} disabled={fixed} />
              </Labeled>
              <Labeled label="Title" hint={`${draft.seo.title.length} of about 60 letters. Empty: the name.`}>
                <input value={draft.seo.title} maxLength={160} onChange={(e) => setSeo({ title: e.target.value })} />
              </Labeled>
              <Labeled label="Description" hint={`${draft.seo.description.length} of about 155 letters. Empty: the description from above.`}>
                <textarea value={draft.seo.description} rows={3} maxLength={400} onChange={(e) => setSeo({ description: e.target.value })} />
              </Labeled>
              <Labeled label="Keywords">
                <input value={draft.seo.keywords} maxLength={400} onChange={(e) => setSeo({ keywords: e.target.value })} />
              </Labeled>
              <Labeled label="Canonical address" hint="Only if the same product also has another address.">
                <input value={draft.seo.canonical} type="url" maxLength={400} onChange={(e) => setSeo({ canonical: e.target.value })} />
              </Labeled>
              <Switch label="Search engines may list this page" checked={!draft.seo.hidden} onChange={(on) => setSeo({ hidden: !on })} />
              <Switch label="Search engines may follow its links" checked={!draft.seo.nofollow} onChange={(on) => setSeo({ nofollow: !on })} />
              <Switch
                label="Write the structured data myself"
                hint="Off: price, stock and name are filled in and stay up to date."
                checked={ownSchema}
                onChange={(on) =>
                  setSeo({ schema: on ? JSON.stringify(autoSchema({ ...looks, category: categories.find((c) => c.id === draft.categoryId)?.name ?? '' }), null, 2) : '' })
                }
              />
              {ownSchema && (
                <Labeled label="Structured data (JSON-LD)">
                  <textarea className="desk-code" value={draft.seo.schema} rows={14} spellCheck={false} maxLength={20000} onChange={(e) => setSeo({ schema: e.target.value })} />
                </Labeled>
              )}
            </div>
          </section>

          {id && (
            <section>
              <h2>History</h2>
              {history.length === 0 && <p className="desk-lead">No changes yet.</p>}
              <ol className="desk-history">
                {history.map((entry, i) => (
                  <li key={i}>
                    <p>{entry.action}</p>
                    <small>
                      {entry.member}, <When value={entry.at} options={DAY_AND_TIME} />
                    </small>
                  </li>
                ))}
              </ol>
              <div className="desk-end">
                <button
                  type="button"
                  className="desk-quiet"
                  disabled={pending || dirty}
                  title={dirty ? 'Save first' : undefined}
                  onClick={() =>
                    run(
                      () => copyProduct(id),
                      (answer) => {
                        router.push(`/admin/products/${answer.id}`);
                        say('This is the copy. It is hidden until you show it.');
                      }
                    )
                  }
                >
                  Make a copy
                </button>
                {!fixed && (
                  <Remove
                    question="Delete this product for good? Orders keep it."
                    pending={pending}
                    onRemove={() =>
                      run(
                        () => deleteProduct(id),
                        () => {
                          setSaved(draft);
                          router.replace('/admin/products');
                          say('Deleted');
                        }
                      )
                    }
                  />
                )}
              </div>
            </section>
          )}
        </div>

        <aside className="desk-looks" aria-label="Preview">
          <Look product={looks} tones={draft} onFocus={(focus) => set({ focus })} />
          {/* The same card with the colours of the other theme */}
          <Look product={looks} tones={{ light: draft.dark, dark: draft.light }} />
          <p>Click the picture to set the spot that the product page zooms in on.</p>
        </aside>
      </div>

      <div className="desk-save" data-dirty={dirty}>
        <Problem>{error}</Problem>
        <span>{dirty ? 'Not saved yet' : id ? 'Everything is saved' : ''}</span>
        <button type="submit" className="desk-button" disabled={pending || (!dirty && id !== null)}>
          {pending ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}

function Look({ product, tones, onFocus }: { product: CatalogProduct; tones: Palette; onFocus?: (focus: [number, number]) => void }) {
  return (
    <div className="palette desk-look" style={paletteVars(tones)}>
      <div
        className="desk-look-picture"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          onFocus?.([Math.round(((e.clientX - box.left) / box.width) * 100), Math.round(((e.clientY - box.top) / box.height) * 100)]);
        }}
      >
        {product.image ? <ProductPicture product={product} sizes="360px" /> : <span className="desk-look-none">No picture yet</span>}
        {onFocus && product.image && <i style={{ left: `${product.focus[0]}%`, top: `${product.focus[1]}%` }} aria-hidden="true" />}
      </div>
      <b>{product.name || 'Name'}</b>
      <span>
        {formatMoney(product.price)} {product.oldPrice && <s>{formatMoney(product.oldPrice)}</s>}
      </span>
    </div>
  );
}

const RemoveRow = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" className="desk-icon" aria-label={label} title={label} onClick={onClick}>
    <Trash2 size={19} aria-hidden="true" />
  </button>
);
const AddRow = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" className="desk-quiet mt-4" onClick={onClick}>
    <Plus size={19} aria-hidden="true" />
    {label}
  </button>
);
