import { Suspense } from "react";
import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { getHomeData } from "@/lib/home-data";
import { CategoryExplorer, type CategoryNode } from "@/components/categories/category-explorer";

function categoryTree(categories: Awaited<ReturnType<typeof getHomeData>>["categories"]): CategoryNode[] {
  const nodes = new Map<number, CategoryNode>();
  categories.forEach((category) => nodes.set(category.id, { ...category, children: [] }));
  const roots: CategoryNode[] = [];
  nodes.forEach((node) => {
    const parent = node.parentId == null ? undefined : nodes.get(Number(node.parentId));
    if (parent && parent.id !== node.id) parent.children.push(node);
    else roots.push(node);
  });
  return roots;
}

async function CategoriesContent() {
  const { categories } = await getHomeData();
  const roots = categoryTree(categories);

  return (
    <main className="mx-auto min-h-[65vh] w-full max-w-[1536px] px-5 py-10 lg:px-8 lg:py-14">
      <header className="mb-8 sm:mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary-dark">Find your green</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">Explore categories</h1>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary sm:text-base">Browse plants and essentials to find the right fit for your home.</p>
      </header>

      <CategoryExplorer tree={roots} />
    </main>
  );
}

function CategoriesLoading() {
  return (
    <main className="mx-auto min-h-[65vh] w-full max-w-[1536px] px-5 py-10 lg:px-8 lg:py-14">
      <div className="h-4 w-28 animate-pulse rounded bg-primary-light" />
      <div className="mt-3 h-10 w-72 animate-pulse rounded bg-surface-variant" />
      <div className="mt-3 h-5 w-full max-w-xl animate-pulse rounded bg-surface-variant" />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse rounded-3xl bg-surface-variant" />
        ))}
      </div>
    </main>
  );
}

export default function CategoriesPage() {
  return (
    <>
      <Navigation />
      <Suspense fallback={<CategoriesLoading />}>
        <CategoriesContent />
      </Suspense>
      <HomeFooter />
    </>
  );
}
