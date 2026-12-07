This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## State Management

- **Why Cart & Wishlist use Zustand:** Multiple separate Client Components (such as product cards, product detail buttons, the navbar item counter, `/cart`, and `/wishlist`) need to read and update the same shopping cart and wishlist state simultaneously. Zustand provides a lightweight shared client store without extra boilerplate.
- **Why modals & dropdowns stay in local state:** UI-only state like whether a modal, confirmation prompt, or dropdown is open belongs to a single component or small subtree, so `useState` is simpler and avoids polluting global state.
- **Why Zustand's standard `create()` needs no Provider:** `create()` returns a React hook backed by a module-level store subscription, so any Client Component can import and subscribe to it directly without wrapping the App Router tree in a Context Provider.
- **Why backend-owned product data is not stored as truth in Zustand:** Products, inventory, and orders are owned by the server/MongoDB and can change independently. Server Components and API routes remain the source of truth for catalog data, while Zustand only holds client-side cart and wishlist selections.
