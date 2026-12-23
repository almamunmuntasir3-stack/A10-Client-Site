"use client";
import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShoppingBag, Store, User } from "lucide-react";
import { signUp, signIn } from "@/lib/auth-client";
import { publicFetch } from "@/lib/api";
import { useToast } from "@/components/Providers";

function SignupInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [accountType, setAccountType] = useState<"buy" | "sell">(sp.get("account") === "sell" ? "sell" : "buy");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)) { toast("Please choose a JPG, PNG, WEBP or GIF image", "error"); return; }
    if (f.size > 5 * 1024 * 1024) { toast("Image must be under 5MB", "error"); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      let image: string | undefined;
      if (file) {
        const fd = new FormData();
        fd.append("image", file);
        const up: any = await publicFetch("/api/upload/image", { method: "POST", body: fd });
        image = up.url;
      }
      const role = accountType === "sell" ? "seller" : "user";
      const res = await signUp.email({ name, email, password, image, role, phone, address } as any);
      if (res.error) {
        toast(res.error.message || "Signup failed", "error");
        setBusy(false);
        return;
      }
      toast(role === "seller" ? "Seller account created! Your application is pending admin approval." : "Account created — welcome to Notunbazar!");
      router.push(role === "seller" ? "/dashboard/seller" : "/dashboard/user");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Signup failed", "error");
      setBusy(false);
    }
  }

  async function google() {
    await signIn.social({ provider: "google", callbackURL: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <h1 className="text-center text-2xl font-black">Create your account</h1>
        <p className="mt-1 text-center text-sm text-stone-500">Join Notunbazar to buy quality pre-owned goods — or sell your own.</p>
        <button onClick={google} className="btn-outline mt-6 w-full">Continue with Google</button>
        <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-teal-100 dark:bg-teal-950" />or<span className="h-px flex-1 bg-teal-100 dark:bg-teal-950" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-center gap-4">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Profile preview" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950" aria-hidden>
                <User className="h-8 w-8" />
              </span>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-outline !px-3 !py-1.5 text-xs" onClick={() => fileRef.current?.click()}>
                {file ? "Change image" : "Add profile image"}
              </button>
              {file && (
                <button type="button" className="btn-outline !px-3 !py-1.5 text-xs" onClick={() => { setFile(null); setPreview(""); }}>
                  Remove
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
          </div>
          <p className="text-xs text-stone-400">Profile image is optional (max 5MB).</p>

          <label className="block text-sm font-medium">Full name
            <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </label>
          <label className="block text-sm font-medium">Email
            <input type="email" className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="block text-sm font-medium">Password
            <input type="password" className="input mt-1" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
          </label>
          <label className="block text-sm font-medium">Phone number
            <input className="input mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="01XXXXXXXXX" />
          </label>
          <label className="block text-sm font-medium">Address
            <input className="input mt-1" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="House, road, area, city" />
          </label>

          <fieldset>
            <legend className="text-sm font-medium">I want to…</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAccountType("buy")}
                aria-pressed={accountType === "buy"}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${accountType === "buy" ? "border-teal-600 bg-teal-700 text-white" : "border-teal-100 hover:bg-teal-50 dark:border-teal-950 dark:hover:bg-teal-950"}`}
              >
                <ShoppingBag className="mx-auto mb-1 h-5 w-5" aria-hidden /> I want to Buy
              </button>
              <button
                type="button"
                onClick={() => setAccountType("sell")}
                aria-pressed={accountType === "sell"}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${accountType === "sell" ? "border-teal-600 bg-teal-700 text-white" : "border-teal-100 hover:bg-teal-50 dark:border-teal-950 dark:hover:bg-teal-950"}`}
              >
                <Store className="mx-auto mb-1 h-5 w-5" aria-hidden /> I want to Sell
              </button>
            </div>
            {accountType === "sell" && (
              <p className="mt-2 rounded-xl bg-teal-50 p-3 text-xs text-teal-900 dark:bg-teal-950 dark:text-teal-100">
                Seller accounts start as <strong>pending</strong>. An admin must approve your seller application (from your
                seller dashboard) before you can publish listings. You can also buy right away.
              </p>
            )}
          </fieldset>

          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? "Creating account…" : "Create Account"}</button>
        </form>
        <p className="mt-5 text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-teal-700 hover:underline dark:text-teal-300">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupInner />
    </Suspense>
  );
}
