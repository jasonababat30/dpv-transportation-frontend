"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const Navigation = () => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    router.push("/");
  };

  const linkClass = (path: string) =>
    `rounded-md px-4 py-2 text-sm font-medium ${
      pathname === path
        ? "bg-blue-600 text-white"
        : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <nav className="mb-6 flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex gap-2">
        <Link href="/dashboard" className={linkClass("/dashboard")}>
          Dashboard
        </Link>

        <Link href="/trips" className={linkClass("/trips")}>
          Trips
        </Link>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="rounded-md px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        Logout
      </button>
    </nav>
  );
};

export default Navigation;
