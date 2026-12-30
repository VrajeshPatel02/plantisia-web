"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FavouriteIcon, Leaf01Icon, Search01Icon, ShoppingCart01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { AnnouncementBar } from "@/components/home/announcement-bar";
import { AccountDrawer } from "@/components/account/account-drawer";

const links = [
  ["Shop", "/shop"],
  ["New Arrivals", "/shop?sort=createdAt:DESC"],
  ["Collections", "/#categories"],
  ["Sale", "/shop?sort=discountedPrice:ASC"],
  ["Contact", "/#contact"],
] as const;

type SessionUser = { id?: number; name?: string | null; email?: string | null; phoneNumber?: string | null };

export function Navigation({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [queryHint, setQueryHint] = useState("");
  const [visible, setVisible] = useState(true);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>();
  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    let active = true;
    fetch("/api/session/me", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { user?: SessionUser | null }) => {
        if (active) setSessionUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setSessionUser(null);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    const loadCartCount = () => fetch("/api/cart", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((cart: { totalItemCount?: number } | null) => { if (active) setCartCount(cart?.totalItemCount ?? 0); })
      .catch(() => { if (active) setCartCount(0); });
    void loadCartCount();
    const updateFromEvent = (event: Event) => {
      const count = (event as CustomEvent<{ totalItemCount?: number }>).detail?.totalItemCount;
      if (Number.isInteger(count)) setCartCount(count!);
      else void loadCartCount();
    };
    window.addEventListener("plantisia-cart-change", updateFromEvent);
    return () => { active = false; window.removeEventListener("plantisia-cart-change", updateFromEvent); };
  }, []);
  useEffect(() => {
    let previousY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 80 || currentY < previousY - 2) setVisible(true);
      else if (currentY > previousY + 2) {
        if (open) setOpen(false);
        setVisible(false);
      }
      previousY = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);
  useEffect(() => {
    const words = ["Flowering Plant", "Indoor plants", "Pots", "Soil"];
    let wordIndex = 0;
    let characterIndex = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const word = words[wordIndex];
      characterIndex += deleting ? -1 : 1;
      setQueryHint(word.slice(0, characterIndex));
      if (characterIndex === word.length) {
        deleting = true;
        timer = setTimeout(tick, 2500);
      } else if (characterIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        timer = setTimeout(tick, 250);
      } else {
        timer = setTimeout(tick, deleting ? 100 : 75);
      }
    };
    timer = setTimeout(tick, 450);
    return () => clearTimeout(timer);
  }, []);
  const theme = "text-white";
  const control = "border-white/30 bg-white text-text-primary placeholder:text-text-muted";
  const updateSessionUser = useCallback((user: SessionUser) => setSessionUser(user), []);

  return <header className={`${overlay ? "fixed inset-x-0 top-0" : "sticky top-0"} z-50 border-b border-white/20 bg-[#1F3A2E] text-white transition-transform duration-150 ease-out ${visible || open ? "translate-y-0" : "-translate-y-full"}`}>
    <AnnouncementBar />
    <div className="mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-8">
      <div className="grid min-h-[64px] grid-cols-[1fr_auto_1fr] items-center gap-3 xl:flex xl:min-h-[72px] xl:justify-between xl:gap-5">
        <button className={`button-press inline-flex size-10 flex-col items-center justify-center justify-self-start gap-[5px] rounded-full hover:bg-white/10 md:hidden ${theme}`} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className={`h-0.5 w-6 rounded-full bg-current transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? "translate-y-[7px] rotate-45" : ""}`} />
          <span className={`h-0.5 w-6 rounded-full bg-current transition-opacity duration-200 motion-reduce:transition-none ${open ? "opacity-0" : "opacity-100"}`} />
          <span className={`h-0.5 w-6 rounded-full bg-current transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
        <Link href="/" className={`col-start-2 flex shrink-0 items-center justify-self-center text-xl font-extrabold tracking-tight ${theme} xl:col-auto`}><HugeiconsIcon icon={Leaf01Icon} size={32} className="mr-2 text-primary" />Plantisia</Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-4 text-sm font-medium md:col-span-3 md:row-start-3 md:flex md:justify-center md:border-t md:border-white/20 md:py-3 xl:col-auto xl:row-auto xl:justify-start xl:border-0 xl:py-0">
          {links.map(([label, href]) => <Link key={label} href={href} className="whitespace-nowrap rounded px-1.5 py-2 transition-colors hover:text-primary">{label}{label === "Sale" && <span className="ml-2 rounded-full bg-accent/20 px-2 py-1 text-xs font-semibold text-white">Offers</span>}</Link>)}
        </nav>
        <form action="/shop" className={`col-span-3 mb-3 flex h-10 w-full items-center rounded-lg border px-3 md:col-span-3 md:col-start-1 md:row-start-2 md:mb-0 md:h-11 md:max-w-2xl md:justify-self-center xl:col-auto xl:row-auto xl:max-w-[360px] xl:flex-1 ${control}`}>
          <label htmlFor="nav-search" className="sr-only">Search plants</label><input id="nav-search" name="search" placeholder={`Search For "${queryHint}"`} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          <button className="button-press grid size-10 place-items-center" aria-label="Search"><HugeiconsIcon icon={Search01Icon} size={23} /></button>
        </form>
        <div className={`col-start-3 row-start-1 flex items-center justify-self-end gap-1 ${theme} xl:col-auto xl:row-auto xl:gap-2`}>
          <Link href="/wishlist" aria-label="Save for later" className="grid size-10 place-items-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"><HugeiconsIcon icon={FavouriteIcon} size={23} /></Link>
          <Link href="/cart" aria-label={`Shopping cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`} className="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"><HugeiconsIcon icon={ShoppingCart01Icon} size={24} /><span className="absolute right-0 top-0 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-white">{cartCount > 99 ? "99+" : cartCount}</span></Link>
          {sessionUser === undefined ? <span aria-label="Checking account" className="size-10 animate-pulse rounded-full bg-white/10" /> : sessionUser ? <AccountDrawer user={sessionUser} onProfileUpdated={updateSessionUser} /> : <>
            <Link href="/login" aria-label="Sign in or register" className="grid size-10 place-items-center rounded-full transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white sm:hidden xl:grid"><HugeiconsIcon icon={UserIcon} size={23} /></Link>
            <Link href="/login" aria-label="Sign in" className="hidden h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#1F3A2E] transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex xl:inline-flex"><HugeiconsIcon icon={UserIcon} size={19} /><span>Sign in</span></Link>
          </>}
        </div>
      </div>
      <nav aria-label="Mobile navigation" aria-hidden={!open} inert={!open} className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:hidden ${open ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`}>
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-1 border-t border-white/20 pb-4 pt-3 text-sm font-medium">
        {sessionUser === null ? <Link href="/login" onClick={() => setOpen(false)} className="rounded px-2 py-2 font-semibold text-white md:hidden">Sign in</Link> : null}
        {links.map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)} className="rounded px-2 py-2 transition hover:text-primary">{label}{label === "Sale" && <span className="ml-2 rounded-full bg-accent/20 px-2 py-1 text-xs font-semibold text-white">Offers</span>}</Link>)}
          </div>
        </div>
      </nav>
    </div>
  </header>;
}

