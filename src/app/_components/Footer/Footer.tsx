import Link from 'next/link'
import React from 'react'

export default function Footer() {
  return (
    <div>
        
      <footer className="border-t border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10">
          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
            
            <div className="col-span-2 md:col-span-1">
              <Link href={"/"} className="text-xl font-black">
                SHOP.CO
              </Link>

              <p className="mt-4 text-sm text-neutral-500">
                We have clothes that suits your style and which
                you&apos;re proud to wear. From women to men.
              </p>
            </div>

            
            {[
              {
                title: "Company",
                items: [
                  "About",
                  "Features",
                  "Works",
                  "Career",
                ],
              },
              {
                title: "Help",
                items: [
                  "Customer Support",
                  "Delivery Details",
                  "Terms & Conditions",
                  "Privacy Policy",
                ],
              },
              {
                title: "FAQ",
                items: [
                  "Account",
                  "Manage Deliveries",
                  "Orders",
                  "Payments",
                ],
              },
              {
                title: "Resources",
                items: [
                  "Free eBooks",
                  "Development Tutorial",
                  "How to - Blog",
                  "Youtube Playlist",
                ],
              },
            ].map((column) => (
              <div key={column.title}>
                <h4 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
                  {column.title}
                </h4>

                <ul className="mt-4 space-y-3 text-sm text-neutral-600">
                  {column.items.map((item) => (
                    <li key={item}>
                      <a
                        href="#"
                        className="hover:text-black"
                      >
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          
          <div className="mt-10 flex flex-col-reverse items-center justify-between gap-4 border-t border-neutral-200 pt-6 sm:flex-row">
            <p className="text-center text-xs text-neutral-500 sm:text-left sm:text-sm">
              Shop.co © 2000-2023, All Rights Reserved
            </p>

            <div className="flex flex-wrap justify-center gap-2 text-[10px] font-medium text-neutral-500 sm:gap-3 sm:text-xs">
              <span className="whitespace-nowrap rounded border border-neutral-200 px-1.5 py-1 sm:px-2">
                VISA
              </span>

              <span className="whitespace-nowrap rounded border border-neutral-200 px-1.5 py-1 sm:px-2">
                Mastercard
              </span>

              <span className="whitespace-nowrap rounded border border-neutral-200 px-1.5 py-1 sm:px-2">
                PayPal
              </span>

              <span className="whitespace-nowrap rounded border border-neutral-200 px-1.5 py-1 sm:px-2">
                Apple Pay
              </span>

              <span className="whitespace-nowrap rounded border border-neutral-200 px-1.5 py-1 sm:px-2">
                G Pay
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
