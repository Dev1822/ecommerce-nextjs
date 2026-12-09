import Link from "next/link";

export default function Footer({ isAdmin = false }: { isAdmin?: boolean }) {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME ?? "NovaMart";

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-semibold text-slate-900">{storeName}</p>
          <p className="mt-1 text-sm text-slate-500">
            &copy; {new Date().getFullYear()} {storeName}. All rights reserved.
          </p>
        </div>

        <nav className="flex flex-wrap gap-5 text-sm">
          {isAdmin ? (
            <>
              <Link href="/admin" className="hover:text-slate-900">
                Dashboard
              </Link>
              <Link href="/admin/products" className="hover:text-slate-900">
                Products
              </Link>
              <Link href="/admin/orders" className="hover:text-slate-900">
                Orders
              </Link>
              <Link href="/admin/users" className="hover:text-slate-900">
                Users
              </Link>
              <Link href="/admin/reviews" className="hover:text-slate-900">
                Reviews
              </Link>
            </>
          ) : (
            <>
              <Link href="/" className="hover:text-slate-900">
                Home
              </Link>
              <Link href="/products" className="hover:text-slate-900">
                Products
              </Link>
              <Link href="/categories" className="hover:text-slate-900">
                Categories
              </Link>
              <Link href="/about" className="hover:text-slate-900">
                About
              </Link>
              <Link href="/contact" className="hover:text-slate-900">
                Contact
              </Link>
              <Link href="/terms" className="hover:text-slate-900">
                Terms
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}
