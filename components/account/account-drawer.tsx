"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, ArrowRight01Icon, Delete02Icon, Edit02Icon, Location01Icon, PackageIcon, UserIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type Profile = { id?: number; name?: string | null; email?: string | null; phoneNumber?: string | null };
type Address = { id: number; fullName: string; phone: string; line1: string; line2?: string; city: string; state: string; postalCode: string; isDefault: boolean };
type AddressForm = Omit<Address, "id">;

const emptyAddress: AddressForm = { fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", isDefault: false };
const fieldClass = "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

async function responseMessage(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || "Something went wrong. Please try again.");
  return payload;
}

export function AccountDrawer({ user, onProfileUpdated }: { user: Profile; onProfileUpdated: (user: Profile) => void }) {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<Profile>(user);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [addressForm, setAddressForm] = useState<AddressForm>(emptyAddress);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      Promise.all([
        fetch("/api/session/profile", { cache: "no-store" }).then(responseMessage),
        fetch("/api/checkout/addresses", { cache: "no-store" }).then(responseMessage),
      ]).then(([profileData, addressData]) => {
        if (!active) return;
        const nextProfile = profileData as Profile;
        setProfile(nextProfile);
        onProfileUpdated(nextProfile);
        setAddresses(Array.isArray(addressData) ? addressData : []);
      }).catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load your account."); })
        .finally(() => { if (active) setLoading(false); });
    }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [open, onProfileUpdated]);

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const saved = await responseMessage(await fetch("/api/session/profile", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), phoneNumber: form.get("phoneNumber") }),
      })) as Profile;
      setProfile(saved); onProfileUpdated(saved); setProfileOpen(false); setNotice("Profile updated.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save your profile."); }
    finally { setSaving(false); }
  };

  const openAddressEditor = (address?: Address) => {
    setAddressId(address?.id ?? null);
    setAddressForm(address ? { fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2 ?? "", city: address.city, state: address.state, postalCode: address.postalCode, isDefault: address.isDefault } : emptyAddress);
    setAddressOpen(true); setError("");
  };

  const saveAddress = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setError("");
    const method = addressId ? "PUT" : "POST";
    const url = addressId ? `/api/checkout/addresses/${addressId}` : "/api/checkout/addresses";
    try {
      const saved = await responseMessage(await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(addressForm) })) as Address;
      setAddresses((current) => addressId ? current.map((address) => address.id === addressId ? saved : address) : [saved, ...current]);
      setAddressOpen(false); setNotice(addressId ? "Address updated." : "Address saved.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to save this address."); }
    finally { setSaving(false); }
  };

  const removeAddress = async (id: number) => {
    setError("");
    try {
      await responseMessage(await fetch(`/api/checkout/addresses/${id}`, { method: "DELETE" }));
      setAddresses((current) => current.filter((address) => address.id !== id)); setNotice("Address removed.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to remove this address."); }
  };

  return <>
    <Button type="button" variant="ghost" aria-label={`Open account for ${profile.name || "customer"}`} onClick={() => setOpen(true)} className="h-10 gap-2 rounded-full bg-white/10 px-3 text-white hover:bg-white/20 hover:text-white">
      <HugeiconsIcon icon={UserIcon} size={19} /><span className="hidden max-w-28 truncate sm:inline">{profile.name?.trim().split(/\s+/)[0] || "Account"}</span>
    </Button>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-[min(100vw,440px)] overflow-y-auto border-l border-border bg-background p-0 sm:max-w-[440px]">
        <SheetHeader className="border-b border-border px-6 py-5 pr-14">
          <SheetTitle className="text-xl font-semibold">Your account</SheetTitle>
          <SheetDescription>Manage your profile, addresses, and orders.</SheetDescription>
        </SheetHeader>
        <div className="space-y-6 p-6">
          {notice && <p role="status" className="rounded-xl bg-primary-light px-4 py-3 text-sm text-primary-dark">{notice}</p>}
          {error && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
          <section className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h3 className="truncate font-semibold text-text-primary">{profile.name || "Plantisia customer"}</h3><p className="mt-1 truncate text-sm text-text-secondary">{profile.email}</p>{profile.phoneNumber && <p className="mt-1 text-sm text-text-secondary">{profile.phoneNumber}</p>}</div>
              <Button variant="outline" size="sm" onClick={() => setProfileOpen(true)} className="shrink-0 rounded-full"><HugeiconsIcon icon={Edit02Icon} size={15} />Edit profile</Button>
            </div>
          </section>

          <Button nativeButton={false} render={<Link href="/orders" onClick={() => setOpen(false)} />} variant="outline" className="h-12 w-full justify-between rounded-xl px-4">
            <span className="inline-flex items-center gap-3"><HugeiconsIcon icon={PackageIcon} size={19} />Orders</span><HugeiconsIcon icon={ArrowRight01Icon} size={18} />
          </Button>

          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div><h3 className="font-semibold text-text-primary">Saved addresses</h3><p className="mt-1 text-sm text-text-secondary">Choose and manage delivery addresses.</p></div>
              <Button size="sm" onClick={() => openAddressEditor()} className="shrink-0 rounded-full"><HugeiconsIcon icon={Add01Icon} size={16} />Add</Button>
            </div>
            {loading ? <p className="rounded-xl border border-border p-4 text-sm text-text-secondary">Loading your account…</p> : addresses.length ? <ul className="space-y-3">{addresses.map((address) => <li key={address.id} className="rounded-2xl border border-border p-4">
              <div className="flex items-start gap-3"><HugeiconsIcon icon={Location01Icon} size={19} className="mt-0.5 shrink-0 text-primary" /><div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><p className="font-medium text-text-primary">{address.fullName}</p>{address.isDefault && <span className="rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary-dark">Default</span>}</div>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">{address.line1}{address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} {address.postalCode}</p><p className="mt-1 text-sm text-text-secondary">{address.phone}</p>
                <div className="mt-3 flex gap-2"><Button variant="outline" size="sm" onClick={() => openAddressEditor(address)} className="rounded-full"><HugeiconsIcon icon={Edit02Icon} size={14} />Edit</Button><Button variant="ghost" size="sm" onClick={() => void removeAddress(address.id)} className="rounded-full text-accent hover:text-accent"><HugeiconsIcon icon={Delete02Icon} size={14} />Remove</Button></div>
              </div></div>
            </li>)}</ul> : !loading ? <p className="rounded-xl border border-dashed border-border px-4 py-5 text-sm text-text-secondary">No saved addresses yet. Add one for a quicker checkout.</p> : null}
          </section>
        </div>
      </SheetContent>
    </Sheet>

    <Dialog open={profileOpen} onOpenChange={setProfileOpen}><DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-lg">
      <DialogHeader><DialogTitle>Edit profile</DialogTitle><DialogDescription>Update the details associated with your account.</DialogDescription></DialogHeader>
      <form onSubmit={(event) => void saveProfile(event)} className="space-y-4">
        <label className="block space-y-1.5 text-sm font-medium">Name<input name="name" required defaultValue={profile.name ?? ""} className={fieldClass} /></label>
        <label className="block space-y-1.5 text-sm font-medium">Email<input name="email" type="email" required defaultValue={profile.email ?? ""} className={fieldClass} /></label>
        <label className="block space-y-1.5 text-sm font-medium">Phone number<input name="phoneNumber" type="tel" defaultValue={profile.phoneNumber ?? ""} className={fieldClass} /></label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter><Button type="button" variant="outline" onClick={() => setProfileOpen(false)} className="rounded-xl">Cancel</Button><Button type="submit" disabled={saving} className="rounded-xl">{saving ? "Saving…" : "Save changes"}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>

    <Dialog open={addressOpen} onOpenChange={setAddressOpen}><DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-lg">
      <DialogHeader><DialogTitle>{addressId ? "Edit address" : "Add an address"}</DialogTitle><DialogDescription>Save a delivery address to your account.</DialogDescription></DialogHeader>
      <form onSubmit={(event) => void saveAddress(event)} className="grid gap-3 sm:grid-cols-2">
        {([ ["fullName", "Full name"], ["phone", "10-digit phone"], ["line1", "Address line 1"], ["line2", "Address line 2 (optional)"], ["city", "City"], ["state", "State"], ["postalCode", "Postal code"] ] as const).map(([key, label]) => <label key={key} className={`block space-y-1.5 text-sm font-medium ${key === "line1" || key === "line2" ? "sm:col-span-2" : ""}`}>{label}<input value={addressForm[key] ?? ""} required={key !== "line2"} inputMode={key === "phone" || key === "postalCode" ? "numeric" : undefined} maxLength={key === "phone" ? 10 : key === "postalCode" ? 6 : undefined} onChange={(event) => setAddressForm((current) => ({ ...current, [key]: event.target.value }))} className={fieldClass} /></label>)}
        <label className="flex items-center gap-2 text-sm text-text-secondary sm:col-span-2"><input type="checkbox" checked={addressForm.isDefault} onChange={(event) => setAddressForm((current) => ({ ...current, isDefault: event.target.checked }))} className="size-4 accent-primary" />Set as default address</label>
        {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
        <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => setAddressOpen(false)} className="rounded-xl">Cancel</Button><Button type="submit" disabled={saving} className="rounded-xl">{saving ? "Saving…" : "Save address"}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
  </>;
}
