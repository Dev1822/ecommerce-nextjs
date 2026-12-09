"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function ProductSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category");
  const currentSort = searchParams.get("sort");
  const currentSearch = searchParams.get("search");

  const isAllProducts =
    pathname === "/products" &&
    !currentCategory &&
    !currentSort &&
    !currentSearch;

  const linkClass = (active: boolean) =>
    `block rounded-md px-2.5 py-1.5 transition-colors ${
      active
        ? "bg-slate-900 font-medium text-white"
        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <aside className="w-full shrink-0 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:w-64">
      <div className="space-y-6">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Categories / Types
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link href="/products" className={linkClass(isAllProducts)}>
                All Products
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=phone"
                className={linkClass(currentCategory === "phone")}
              >
                Phones
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=accessory"
                className={linkClass(currentCategory === "accessory")}
              >
                Accessories
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=service"
                className={linkClass(currentCategory === "service")}
              >
                Service Plans
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=warranty"
                className={linkClass(currentCategory === "warranty")}
              >
                Warranty
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=tv"
                className={linkClass(currentCategory === "tv")}
              >
                Cable TV
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Filters
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link
                href="/products?sort=price"
                className={linkClass(currentSort === "price")}
              >
                Sort by Price
              </Link>
            </li>
            <li>
              <Link
                href="/products?search=ACME"
                className={linkClass(currentSearch === "ACME")}
              >
                Brand: ACME
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Featured Items
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link
                href="/products/ac3"
                className={linkClass(pathname === "/products/ac3")}
              >
                AC3 Phone
              </Link>
            </li>
            <li>
              <Link
                href="/products/ac7"
                className={linkClass(pathname === "/products/ac7")}
              >
                AC7 Phone
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
