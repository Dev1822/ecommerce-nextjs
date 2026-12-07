import Link from "next/link";

export default function ProductSidebar() {
  return (
    <aside className="w-full shrink-0 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:w-64">
      <div className="space-y-6">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Categories / Types
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link
                href="/products"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                All Products
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=phone"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Phones
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=accessory"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Accessories
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=service"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Service Plans
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=warranty"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Warranty
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=tv"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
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
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Sort by Price
              </Link>
            </li>
            <li>
              <Link
                href="/products?search=ACME"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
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
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                AC3 Phone
              </Link>
            </li>
            <li>
              <Link
                href="/products/ac7"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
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
