"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { TopNav } from "@/components/top-nav";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const callbackUrl = useMemo(() => {
    if (typeof window === "undefined") return "/";
    const url = new URL(window.location.href);
    return url.searchParams.get("callbackUrl") || "/";
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(callbackUrl);
    }
  }, [status, router, callbackUrl]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(undefined);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });

    if (!result || result.error) {
      setError("邮箱或密码错误");
      setLoading(false);
      return;
    }

    router.replace(callbackUrl);
  };

  return (
    <main className="app-shell">
      <TopNav />
      <section className="card mx-auto max-w-md">
        <h1 className="text-2xl font-bold">邮箱登录</h1>
        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          <input
            type="email"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="邮箱"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "登录中..." : "登录"}
          </button>
        </form>
        <p className="mt-3 text-sm text-muted">
          还没有账号？<Link href="/register" className="text-primary underline">去注册</Link>
        </p>
      </section>
    </main>
  );
}
