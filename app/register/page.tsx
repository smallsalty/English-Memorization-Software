"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { TopNav } from "@/components/top-nav";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setLoading(true);

    const registerRes = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!registerRes.ok) {
      const data = (await registerRes.json()) as { message?: string };
      setError(data.message || "注册失败");
      setLoading(false);
      return;
    }

    const signInRes = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!signInRes || signInRes.error) {
      setError("注册成功，但自动登录失败，请手动登录");
      setLoading(false);
      return;
    }

    router.replace("/");
  };

  return (
    <main className="app-shell">
      <TopNav />
      <section className="card mx-auto max-w-md">
        <h1 className="text-2xl font-bold">注册账号</h1>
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
            minLength={6}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="密码（至少6位）"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "提交中..." : "注册并登录"}
          </button>
        </form>
        <p className="mt-3 text-sm text-muted">
          已有账号？<Link href="/login" className="text-primary underline">去登录</Link>
        </p>
      </section>
    </main>
  );
}
