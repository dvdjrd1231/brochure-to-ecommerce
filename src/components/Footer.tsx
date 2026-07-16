const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "Acme Store";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-gray-500 sm:flex-row">
        <p>
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </p>
        <p className="text-gray-400">
          Secure checkout · No card details are stored on our servers.
        </p>
      </div>
    </footer>
  );
}
