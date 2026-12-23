"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { useToast } from "@/components/Providers";

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const redirect = sp.get("redirect") || "/dashboard";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await signIn.email({ email, password });
    setBusy(false);
    if (res.error) {
      toast(res.error.message || "Login failed. Check your email and password.", "error");
      return;
    }
    toast("Welcome back to Notunbazar!");
    router.push(redirect);
    router.refresh();
  }

  async function google() {
    await signIn.social({ provider: "google", callbackURL: redirect });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <h1 className="text-center text-2xl font-black">Welcome back</h1>
        <p className="mt-1 text-center text-sm text-stone-500">Login to buy, sell and manage your orders.</p>
        <button onClick={google} className="btn-outline mt-6 w-full">Continue with Google</button>
        <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-teal-100 dark:bg-teal-950" />or<span className="h-px flex-1 bg-teal-100 dark:bg-teal-950" />
        </div>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">Email
            <input type="email" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="block text-sm font-medium">Password
            <input type="password" className="input mt-1" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "Logging in…" : "Login"}</button>
        </form>
        <p className="mt-5 text-center text-sm">
          No account?{" "}
          <Link href="/signup" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
