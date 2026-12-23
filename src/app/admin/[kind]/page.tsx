import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Collection } from '@/components/admin/Collection';
import { COLLECTIONS, Kind, infoOf } from '@/components/admin/collections';
import { DeskPage } from '@/components/admin/DeskPage';
import { PAGE_SIZE, listEntries, productNames } from '@/lib/desk/collections';
import { pageOf, param } from '@/lib/desk/params';

const isKind = (kind: string): kind is Kind => Object.hasOwn(COLLECTIONS, kind);

export const generateStaticParams = () => Object.keys(COLLECTIONS).map((kind) => ({ kind }));

export async function generateMetadata({ params }: PageProps<'/admin/[kind]'>): Promise<Metadata> {
  const { kind } = await params;
  return isKind(kind) ? { title: infoOf(kind).title } : {};
}

export default async function CollectionPage({ params, searchParams }: PageProps<'/admin/[kind]'>) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  const { title, adminOnly, fields } = infoOf(kind);
  return (
    <DeskPage key={kind} title={title}>
      {async (me) => {
        if (adminOnly && me.role === 'manager') redirect('/admin');
        const asked = await searchParams;
        const search = param(asked, 'q');
        const page = pageOf(asked);
        const [list, products] = await Promise.all([listEntries(kind, search, page), fields.some(({ options }) => options === 'products') ? productNames() : []]);
        return <Collection kind={kind} {...list} page={page} size={PAGE_SIZE} search={search} products={products} me={me.id} />;
      }}
    </DeskPage>
  );
}
