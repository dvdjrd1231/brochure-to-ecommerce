import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <AdminShell>
      <Link
        href="/admin/products"
        className="mb-4 inline-block text-sm text-gray-500 hover:text-gray-900"
      >
        ← Back to products
      </Link>
      <h1 className="mb-6 text-2xl font-bold">New product</h1>
      <ProductForm />
    </AdminShell>
  );
}
