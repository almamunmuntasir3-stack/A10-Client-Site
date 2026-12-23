"use client";
import { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { useToast } from "@/components/Providers";

const SUPPORT_EMAIL = "support@notunbazar.com";

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(form.subject || "Notunbazar enquiry");
    const body = encodeURIComponent(`From: ${form.name} <${form.email}>\n\n${form.message}`);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    toast("Opening your email client…", "info");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14">
      <h1 className="text-3xl font-black">Contact Us</h1>
      <p className="mt-2 text-stone-500">Questions about an order, a listing or becoming a seller? We&apos;re here to help.</p>
      <div className="mt-8 grid gap-8 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <div className="card flex gap-3 p-5">
            <Mail className="mt-0.5 h-6 w-6 text-teal-700" aria-hidden />
            <div><h2 className="font-bold">Email support</h2><a href={`mailto:${SUPPORT_EMAIL}`} className="text-sm text-teal-700 hover:underline dark:text-teal-300">{SUPPORT_EMAIL}</a><p className="mt-1 text-sm text-stone-500">We reply within 1–2 business days.</p></div>
          </div>
          <div className="card flex gap-3 p-5">
            <MapPin className="mt-0.5 h-6 w-6 text-teal-700" aria-hidden />
            <div><h2 className="font-bold">Community marketplace</h2><p className="text-sm text-stone-500">Serving buyers and sellers across Bangladesh. Orders are arranged between buyer and seller with platform payment protection.</p></div>
          </div>
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6 md:col-span-3" aria-label="Contact form">
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label mb-1">Your name</span><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoComplete="name" /></label>
            <label><span className="label mb-1">Your email</span><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" /></label>
          </div>
          <label><span className="label mb-1">Subject</span><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
          <label><span className="label mb-1">Message</span><textarea className="input" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></label>
          <button className="btn-primary !py-3"><Send className="h-4 w-4" aria-hidden /> Send via email</button>
          <p className="text-xs text-stone-500">Submitting opens your email app addressed to {SUPPORT_EMAIL} — nothing is stored on this site.</p>
        </form>
      </div>
    </div>
  );
}
