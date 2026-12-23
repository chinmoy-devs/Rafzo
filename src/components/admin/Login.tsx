'use client';

import React, { useActionState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { logIn } from '@/app/admin/actions';

export function Login({ ready }: { ready: boolean }) {
  const [error, action, pending] = useActionState(logIn, '');

  return (
    <div role="main" className="mail admin admin-login">
      <Link href="/" className="admin-logo admin-logo-large">
        <Image src="/assets/rafzo-logo.webp" alt="Rafzo, back to the shop" fill sizes="200px" priority className="object-contain" />
      </Link>
      <form action={action} className="letter admin-door">
        <span className="letter-stripes" aria-hidden="true" />
        <h1 className="mail-title text-[clamp(44px,7vw,72px)]">Admin</h1>
        {ready ? (
          <>
            <div className="letter-field mt-9">
              <label htmlFor="admin-login">Email or name</label>
              <input id="admin-login" name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus maxLength={254} defaultValue="admin" />
            </div>
            <div className="letter-field mt-7">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                maxLength={200}
                aria-invalid={Boolean(error)}
                aria-describedby="admin-error"
              />
            </div>
            <p id="admin-error" role="alert" className="mt-4 text-[17px] font-medium text-[var(--error)] empty:hidden">
              {!pending && error}
            </p>
            <button type="submit" disabled={pending} className="mail-button admin-enter mt-8 w-full">
              {pending ? 'Checking...' : 'Log in'}
              <ArrowRight size={21} aria-hidden="true" />
            </button>
          </>
        ) : (
          <p className="mt-6 text-[19px] leading-relaxed">
            There is no password yet. Run <code className="font-semibold">npm run admin-password</code> in the project folder, then
            reload this page.
          </p>
        )}
      </form>
    </div>
  );
}
