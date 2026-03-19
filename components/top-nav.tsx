"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/learn", label: "学习" },
  { href: "/spelling", label: "拼写" },
  { href: "/notebook", label: "生词本" },
];

export function TopNav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <nav className="flex flex-wrap items-center gap-3">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                active ? "bg-primary text-white" : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 text-sm">
        {status === "authenticated" && session?.user?.email ? (
          <>
            <span className="text-muted">{session.user.email}</span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              退出
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn-secondary">
              登录
            </Link>
            <Link href="/register" className="btn-primary">
              注册
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
