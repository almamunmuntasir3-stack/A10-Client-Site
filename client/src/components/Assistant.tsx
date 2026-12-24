"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";
import { publicFetch } from "@/lib/api";
import { bdt } from "@/lib/market";

type Msg = {
  role: "user" | "assistant";
  text: string;
  listings?: { id: string; title: string; price: number; images?: string[]; condition?: string; location?: string; categoryName?: string }[];
};

const SUGGESTIONS = ["I need a used phone under 30000 BDT in Dhaka", "How do I sell an item?", "Explain product conditions", "How do payments work?"];

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", text: "Hi, I'm the Notunbazar Assistant. Tell me what you're looking for — for example “used iPhone under 30,000 BDT in Dhaka” — and I'll check real approved listings. I can also explain selling, payments and reviews." },
  ]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  // On phones the chat is full-screen; track the visual viewport so the
  // input stays above the on-screen keyboard instead of behind it.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const vv = window.visualViewport;
    if (!panel || !vv) return;
    const apply = () => {
      panel.style.height = window.innerWidth < 640 ? `${vv.height}px` : "";
    };
    apply();
    vv.addEventListener("resize", apply);
    window.addEventListener("orientationchange", apply);
    return () => {
      vv.removeEventListener("resize", apply);
      window.removeEventListener("orientationchange", apply);
      panel.style.height = "";
    };
  }, [open]);

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: message }]);
    setBusy(true);
    try {
      const data: any = await publicFetch("/api/ai/chat", { method: "POST", body: { message } });
      setMsgs((m) => [...m, { role: "assistant", text: data.reply, listings: data.listings || [] }]);
    } catch (e: any) {
      setMsgs((m) => [...m, { role: "assistant", text: `Sorry — the assistant is unavailable right now (${e.message || "network error"}). You can browse listings directly.` }]);
    } finally {
      setBusy(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Notunbazar Assistant"
        title="Notunbazar Assistant"
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-[110] flex h-12 w-12 items-center justify-center rounded-full bg-teal-700 text-white shadow-lg transition hover:bg-teal-800 lg:bottom-5 lg:right-5 lg:h-[52px] lg:w-[52px]"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <MessageCircle className="h-5.5 w-5.5" aria-hidden />}
      </button>

      {open && (
        <section
          ref={panelRef}
          className="fixed inset-0 z-[110] flex h-dvh w-full flex-col overflow-hidden bg-white shadow-2xl sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[min(560px,calc(100dvh-8rem))] sm:w-[min(400px,calc(100vw-2rem))] sm:rounded-2xl sm:border sm:border-teal-100 dark:bg-[#1d2924] dark:sm:border-teal-900"
          aria-label="Notunbazar Assistant chat"
        >
          <header className="flex items-center gap-2 bg-teal-800 px-4 py-3 text-white">
            <Sparkles className="h-5 w-5" aria-hidden />
            <div>
              <p className="font-bold leading-tight">Notunbazar Assistant</p>
              <p className="text-xs text-teal-100">Recommends only real approved listings</p>
            </div>
            <button
              className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center rounded-full transition hover:bg-teal-700"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-teal-50/60 p-4 dark:bg-teal-950/40" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm ${m.role === "user" ? "bg-teal-700 text-white" : "bg-white shadow-sm dark:bg-[#1D2924]"}`}>
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.listings && m.listings.length > 0 && (
                    <ul className="mt-2 space-y-2">
                      {m.listings.map((l) => (
                        <li key={l.id}>
                          <Link href={`/listings/${l.id}`} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl border border-teal-100 bg-teal-50/60 p-2 hover:bg-teal-50 dark:border-teal-900 dark:bg-teal-950">
                            {l.images?.[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={l.images[0]} alt="" className="h-11 w-11 rounded-lg object-cover" />
                            ) : (
                              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-100 font-bold text-teal-800">{l.title[0]}</span>
                            )}
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-teal-900 dark:text-teal-100">{l.title}</span>
                              <span className="block text-xs text-teal-800 dark:text-teal-200">
                                {bdt(l.price)} · {l.condition} · {l.location || ""}
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start" aria-label="Assistant is thinking">
                <div className="flex gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-[#1D2924]">
                  {[0, 1, 2].map((n) => (
                    <span key={n} className="h-2 w-2 animate-bounce rounded-full bg-teal-600" style={{ animationDelay: `${n * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-teal-100 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-teal-950">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="chip hover:bg-teal-50 dark:hover:bg-teal-950" disabled={busy}>
                  {s}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex gap-2"
            >
              <label className="sr-only" htmlFor="assistant-input">Ask the Notunbazar Assistant</label>
              <input id="assistant-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. used bicycle under 15000 in Chittagong" className="input !rounded-full" disabled={busy} />
              <button className="btn-primary !rounded-full !px-3.5" disabled={busy || !input.trim()} aria-label="Send message">
                <Send className="h-4 w-4" aria-hidden />
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
