import React from 'react';
import { HomePage } from '@/components/home/HomePage';
import { getHomeReviews } from '@/lib/store';

export default async function Home() {
  return <HomePage reviews={await getHomeReviews()} />;
}
