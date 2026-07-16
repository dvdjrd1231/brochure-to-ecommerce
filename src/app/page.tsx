import { getActiveProducts } from "@/lib/queries";
import { Catalogue } from "@/components/Catalogue";

// Always reflect the latest catalogue edits from the admin panel.
export const dynamic = "force-dynamic";

const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Acme Store";

export default async function HomePage() {
  const products = await getActiveProducts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-12 text-center text-white sm:py-16">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Welcome to {storeName}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-brand-50">
          Browse the catalogue, search instantly, and check out securely — all
          without leaving the page.
        </p>
      </section>

      {products.length === 0 ? (
        <EmptyState />
      ) : (
        <Catalogue products={products} />
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
      <h2 className="text-lg font-semibold text-gray-900">No products yet</h2>
      <p className="mt-2 text-gray-500">
        Add your first product from the{" "}
        <a href="/admin" className="text-brand-600 underline">
          admin panel
        </a>
        , or run <code className="rounded bg-gray-100 px-1">npm run db:seed</code>{" "}
        to load the demo catalogue.
      </p>
    </div>
  );
}
