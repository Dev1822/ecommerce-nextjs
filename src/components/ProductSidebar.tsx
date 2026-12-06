import Link from "next/link";

export default function ProductSidebar() {
  return (
    <aside className="w-full shrink-0 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 md:w-64">
      <div className="space-y-6">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Categories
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
                href="/products?category=electronics"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Electronics
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=accessories"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Accessories
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=audio"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Audio
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Subcategories &amp; Filters
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link
                href="/products?category=electronics&subCategory=earphone"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Electronics / Earphone
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=electronics&subCategory=mobile"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Electronics / Mobile
              </Link>
            </li>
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
                href="/products?page=2"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Page 2
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Brands
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link
                href="/products?search=NovaTech"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                NovaTech
              </Link>
            </li>
            <li>
              <Link
                href="/products?search=Apex%20Gear"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Apex Gear
              </Link>
            </li>
            <li>
              <Link
                href="/products?search=ZenCraft"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                ZenCraft
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Sample Products
          </h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>
              <Link
                href="/products/1"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Product #1
              </Link>
            </li>
            <li>
              <Link
                href="/products/25"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Product #25
              </Link>
            </li>
            <li>
              <Link
                href="/products/100"
                className="block rounded-md px-2.5 py-1.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                Product #100
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
