'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export const Footer: React.FC = () => {
  return (
    <footer className="relative w-full bg-[#020d18] overflow-hidden pt-16 pb-12">
      {/* Background Image requested by user */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <Image
          src="/images/footer/image 52.webp"
          alt="Footer Background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Seamless top blend with dark background */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#020d18] via-[#020d18]/60 to-transparent" />
      </div>

      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 relative z-10 flex flex-col items-center">
        {/* Exact Giant "RAFZO" SVG provided by the user with clean gap before the footer card */}
        <div className="w-full flex justify-center mb-8 sm:mb-12 lg:mb-16 select-none pointer-events-none">
          <svg
            className="w-full h-auto max-w-[1220px] drop-shadow-[0_10px_35px_rgba(5,130,255,0.3)]"
            viewBox="0 0 1220 452"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g style={{ mixBlendMode: 'hard-light' }}>
              <path
                d="M-4.95911e-05 -0.20003H103.668C139.708 -0.20003 165.996 8.27997 182.532 25.24C199.068 41.776 207.336 67.428 207.336 102.196V129.544C207.336 175.76 192.072 205.016 161.544 217.312V218.584C178.504 223.672 190.376 234.06 197.16 249.748C204.368 265.436 207.972 286.424 207.972 312.712V390.94C207.972 403.66 208.396 414.048 209.244 422.104C210.092 429.736 212.212 437.368 215.604 445H144.372C141.828 437.792 140.132 431.008 139.284 424.648C138.436 418.288 138.012 406.84 138.012 390.304V308.896C138.012 288.544 134.62 274.34 127.836 266.284C121.476 258.228 110.24 254.2 94.128 254.2H69.96V445H-4.95911e-05V-0.20003ZM95.4 190.6C109.392 190.6 119.78 186.996 126.564 179.788C133.772 172.58 137.376 160.496 137.376 143.536V109.192C137.376 93.08 134.408 81.42 128.472 74.212C122.96 67.004 114.056 63.4 101.76 63.4H69.96V190.6H95.4ZM323.292 -0.20003H418.056L490.56 445H420.6L407.88 356.596V357.868H328.38L315.66 445H250.788L323.292 -0.20003ZM399.612 297.448L368.448 77.392H367.176L336.648 297.448H399.612ZM537.221 -0.20003H722.297V63.4H607.181V187.42H697.493V251.02H607.181V445H537.221V-0.20003ZM754.574 382.672L884.318 63.4H760.934V-0.20003H959.366V62.128L829.622 381.4H959.366V445H754.574V382.672ZM1112.84 451.36C1078.49 451.36 1052.2 441.608 1033.97 422.104C1015.74 402.6 1006.62 375.04 1006.62 339.424V105.376C1006.62 69.76 1015.74 42.2 1033.97 22.696C1052.2 3.19198 1078.49 -6.56002 1112.84 -6.56002C1147.18 -6.56002 1173.47 3.19198 1191.7 22.696C1209.93 42.2 1219.05 69.76 1219.05 105.376V339.424C1219.05 375.04 1209.93 402.6 1191.7 422.104C1173.47 441.608 1147.18 451.36 1112.84 451.36ZM1112.84 387.76C1137 387.76 1149.09 373.132 1149.09 343.876V100.924C1149.09 71.668 1137 57.04 1112.84 57.04C1088.67 57.04 1076.58 71.668 1076.58 100.924V343.876C1076.58 373.132 1088.67 387.76 1112.84 387.76Z"
                fill="url(#paint0_linear_42_548)"
              />
            </g>
            <defs>
              <linearGradient
                id="paint0_linear_42_548"
                x1="609.924"
                y1="75"
                x2="609.924"
                y2="427"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" stopOpacity="0.2" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Floating White Card Footer */}
        <div className="w-full bg-white dark:bg-[#071324] border border-slate-200 dark:border-[#449df6]/40 rounded-[16px] p-8 sm:p-12 lg:p-14 shadow-2xl text-slate-900 dark:text-white">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            {/* Column 1: Rafzo Brand & Contact Info */}
            <div className="lg:col-span-2 space-y-6">
              <Link href="/" className="inline-block">
                <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-sans hover:text-[#0582ff] transition-colors">
                  Rafzo
                </h3>
              </Link>

              <div className="space-y-3.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 font-normal">
                {/* Phone */}
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 relative shrink-0">
                    <Image
                      src="/assets/figma/imgFrame11.svg"
                      alt="Phone"
                      width={20}
                      height={20}
                    />
                  </div>
                  <a href="tel:+25425852359" className="hover:text-[#0582ff] transition-colors">
                    (254+) 2585 2359
                  </a>
                </div>

                {/* Email */}
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 relative shrink-0">
                    <Image
                      src="/assets/figma/imgFrame12.svg"
                      alt="Email"
                      width={20}
                      height={20}
                    />
                  </div>
                  <a href="mailto:contact@orvelle.gmail.com" className="hover:text-[#0582ff] transition-colors">
                    contact@orvelle.gmail.com
                  </a>
                </div>

                {/* Address */}
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 relative shrink-0">
                    <Image
                      src="/assets/figma/imgFrame13.svg"
                      alt="Location"
                      width={20}
                      height={20}
                    />
                  </div>
                  <span>123 Tech Avenue, New York, USA</span>
                </div>
              </div>

              {/* Social Icons row */}
              <div className="flex items-center gap-2 pt-2">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-[#0582ff] flex items-center justify-center cursor-pointer transition-colors border border-slate-200 dark:border-white/10"
                  title="Facebook"
                >
                  <div className="w-4 h-4 relative">
                    <Image
                      src="/assets/figma/imgFrame14.svg"
                      alt="Facebook"
                      width={16}
                      height={16}
                    />
                  </div>
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-[#0582ff] flex items-center justify-center cursor-pointer transition-colors border border-slate-200 dark:border-white/10"
                  title="Instagram"
                >
                  <div className="w-4 h-4 relative">
                    <Image
                      src="/assets/figma/imgFrame15.svg"
                      alt="Instagram"
                      width={16}
                      height={16}
                    />
                  </div>
                </a>

                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-[#0582ff] flex items-center justify-center cursor-pointer transition-colors border border-slate-200 dark:border-white/10"
                  title="Twitter / X"
                >
                  <div className="w-4 h-4 relative">
                    <Image
                      src="/assets/figma/imgFrame16.svg"
                      alt="X"
                      width={16}
                      height={16}
                    />
                  </div>
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-8 h-8 rounded-md bg-slate-100 dark:bg-white/10 hover:bg-[#0582ff] flex items-center justify-center cursor-pointer transition-colors border border-slate-200 dark:border-white/10"
                  title="LinkedIn"
                >
                  <div className="w-4 h-4 relative">
                    <Image
                      src="/assets/figma/imgFrame17.svg"
                      alt="LinkedIn"
                      width={16}
                      height={16}
                    />
                  </div>
                </a>
              </div>
            </div>

            {/* Column 2: Company */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-slate-900 dark:text-white">Company</h4>
              <ul className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-[#7c7c7c]">
                <li><Link href="/about" className="hover:text-[#0582ff] transition-colors">Our Story</Link></li>
                <li><Link href="/about" className="hover:text-[#0582ff] transition-colors">About Us</Link></li>
                <li><Link href="/discount" className="hover:text-[#0582ff] transition-colors font-medium text-[#0582ff]">Mega Sale</Link></li>
                <li><Link href="/contact" className="hover:text-[#0582ff] transition-colors">Reviews</Link></li>
                <li><Link href="/about" className="hover:text-[#0582ff] transition-colors">Careers</Link></li>
              </ul>
            </div>

            {/* Column 3: Shop */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-slate-900 dark:text-white">Shop</h4>
              <ul className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-[#7c7c7c]">
                <li><Link href="/shop" className="hover:text-[#0582ff] transition-colors">All Products</Link></li>
                <li><Link href="/shop" className="hover:text-[#0582ff] transition-colors">Smartphones</Link></li>
                <li><Link href="/shop" className="hover:text-[#0582ff] transition-colors">Headphones</Link></li>
                <li><Link href="/shop" className="hover:text-[#0582ff] transition-colors">Smartwatches</Link></li>
                <li><Link href="/discount" className="hover:text-[#0582ff] transition-colors">Discount Deals</Link></li>
              </ul>
            </div>

            {/* Column 4: Customer Support */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-slate-900 dark:text-white">Customer Support</h4>
              <ul className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-[#7c7c7c]">
                <li><Link href="/contact" className="hover:text-[#0582ff] transition-colors">Contact Us</Link></li>
                <li><Link href="/track-order" className="hover:text-[#0582ff] transition-colors font-medium text-[#0582ff]">Order Tracking</Link></li>
                <li><Link href="/cart" className="hover:text-[#0582ff] transition-colors">My Cart</Link></li>
                <li><Link href="/contact" className="hover:text-[#0582ff] transition-colors">Shipping & Delivery</Link></li>
                <li><Link href="/contact" className="hover:text-[#0582ff] transition-colors">Returns & Refunds</Link></li>
              </ul>
            </div>
          </div>

          {/* Divider Line */}
          <div className="w-full h-px relative my-8">
            <Image
              src="/assets/figma/imgLine78.svg"
              alt="Divider"
              fill
              className="object-cover"
            />
          </div>

          {/* Bottom Copyright & Terms Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-800 dark:text-slate-300">
            <Link href="/contact" className="hover:underline">
              Privacy & Policy
            </Link>

            <p className="text-center font-medium">
              © 2026 <strong className="text-[#0258b8] font-bold">RAFZO</strong> All Rights Reserved
            </p>

            <Link href="/contact" className="hover:underline">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
