"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { HomeCategory } from "@/lib/home-data";

export type CategoryNode = HomeCategory & { children: CategoryNode[] };
type Hit = { category: CategoryNode; trail: string };

function flatten(nodes: CategoryNode[], parents: string[] = []): Hit[] {
  return nodes.flatMap((category) => [
    { category, trail: parents.join(" / ") },
    ...flatten(category.children, [...parents, category.name]),
  ]);
}

function CategoryCircle({ name, src, className }: { name: string; src: string | null; className: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary-light ${className}`}>
      {src ? <Image src={src} alt="" fill sizes="128px" unoptimized className="object-cover" /> : <span className="text-xl font-semibold text-primary-dark">{name.charAt(0).toUpperCase()}</span>}
    </span>
  );
}

export function CategoryExplorer({ tree }: { tree: CategoryNode[] }) {
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(tree[0]?.id ?? 0);
  const all = useMemo(() => flatten(tree), [tree]);
  const normalizedQuery = query.trim().toLowerCase();
  const hits = normalizedQuery ? all.filter(({ category }) => category.name.toLowerCase().includes(normalizedQuery)) : [];
  const active = tree.find((category) => category.id === activeId) ?? tree[0];

  if (!tree.length) return <p className="rounded-lg border border-dashed border-border p-10 text-center text-text-secondary">No categories yet. Check back soon.</p>;

  return (
    <div>
      <label className="mb-8 block max-w-sm">
        <span className="sr-only">Search categories</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search categories" className="h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20" />
      </label>

      {normalizedQuery ? (
        hits.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{hits.map(({ category, trail }) => <li key={category.id}><Link href={`/shop?categoryId=${category.id}`} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface-variant"><CategoryCircle name={category.name} src={category.imageUrl} className="size-14" /><span className="min-w-0"><span className="block font-semibold text-text-primary">{category.name}</span>{trail && <span className="block truncate text-sm text-text-secondary">in {trail}</span>}</span></Link></li>)}</ul> : <p className="text-sm text-text-secondary">No category matches “{query.trim()}”. Try another search.</p>
      ) : <>
        <div role="tablist" aria-label="Parent categories" className="flex gap-3 overflow-x-auto pb-3 sm:gap-5">
          {tree.map((parent) => <button key={parent.id} type="button" role="tab" aria-selected={parent.id === active.id} onClick={() => setActiveId(parent.id)} className="group flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl px-1 py-2 text-center text-sm text-text-secondary sm:w-28">
            <CategoryCircle name={parent.name} src={parent.imageUrl} className={`size-20 ring-offset-2 ring-offset-background transition-shadow sm:size-24 ${parent.id === active.id ? "ring-2 ring-primary" : "group-hover:ring-2 group-hover:ring-primary/40"}`} />
            <span className="leading-tight">{parent.name}</span>
          </button>)}
        </div>

        {active && <section role="tabpanel" aria-label={active.name} className="mt-7 border-t border-border pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-text-primary">{active.name}</h2>
            <Link href={`/shop?categoryId=${active.id}`} className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary-dark transition-colors hover:bg-primary-light">Browse all {active.name}</Link>
          </div>
          {active.children.length ? <ul className="mt-7 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">{active.children.map((child) => <ChildCard key={child.id} node={child} />)}</ul> : <p className="mt-6 text-sm text-text-secondary">No subcategories here. Browse this category to see its products.</p>}
        </section>}
      </>}
    </div>
  );
}

function ChildCard({ node }: { node: CategoryNode }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? node.children : node.children.slice(0, 4);
  const more = node.children.length - 4;
  return <li className="flex min-w-0 gap-4">
    <Link href={`/shop?categoryId=${node.id}`} aria-label={`Browse ${node.name}`} className="shrink-0 self-start rounded-full"><CategoryCircle name={node.name} src={node.imageUrl} className="size-16 sm:size-20" /></Link>
    <div className="min-w-0 pt-1">
      <Link href={`/shop?categoryId=${node.id}`} className="font-semibold leading-tight text-text-primary hover:text-primary-dark hover:underline">{node.name}</Link>
      {node.children.length > 0 && <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {visible.map((sub) => <Link key={sub.id} href={`/shop?categoryId=${sub.id}`} className="rounded-full bg-surface-variant px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-primary-light hover:text-primary-dark">{sub.name}</Link>)}
        {more > 0 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className="rounded-full px-2 py-1 text-xs font-semibold text-primary-dark hover:bg-primary-light">{expanded ? "Show less" : `${more} more`}</button>}
      </div>}
    </div>
  </li>;
}
