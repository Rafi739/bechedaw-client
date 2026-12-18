import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import {
  CategoryCard,
  LiveCategoryCard,
} from "@/components/marketplace/category-card";
import { ListingCard } from "@/components/marketplace/listing-card";
import { ProductCard } from "@/components/marketplace/product-card";
import { fetchCategories, fetchListings } from "@/lib/marketplace-api";
import { categories, featuredProducts } from "@/lib/marketplace-data";
import {
  listingConditions,
  listingSorts,
  type ListingCondition,
  type ListingSort,
} from "@/types/marketplace-api";

type SearchParams = Record<string, string | string[] | undefined>;

type HomePageProps = {
  searchParams: Promise<SearchParams>;
};

type MarketplaceFilters = {
  search: string;
  categoryId: string;
  condition: ListingCondition | "";
  sort: ListingSort;
  page: number;
};

const pageSize = 8;

function getSingleValue(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function parseFilters(searchParams: SearchParams): MarketplaceFilters {
  const search = getSingleValue(searchParams.search)?.trim().slice(0, 100) ?? "";
  const categoryId =
    getSingleValue(searchParams.categoryId)?.trim().slice(0, 128) ?? "";
  const conditionValue = getSingleValue(searchParams.condition);
  const sortValue = getSingleValue(searchParams.sort);
  const pageValue = getSingleValue(searchParams.page);
  const parsedPage =
    pageValue && /^[1-9]\d*$/.test(pageValue) ? Number(pageValue) : 1;

  return {
    search,
    categoryId,
    condition: listingConditions.find((condition) => condition === conditionValue) ?? "",
    sort: listingSorts.find((sort) => sort === sortValue) ?? "newest",
    page: Number.isSafeInteger(parsedPage)
      ? Math.min(parsedPage, 1_000_000)
      : 1,
  };
}

function filterDemoProducts(
  filters: MarketplaceFilters,
  categoryName: string | undefined,
) {
  if ((filters.categoryId && !categoryName) || filters.condition) {
    return [];
  }

  const search = filters.search.toLocaleLowerCase();
  const category = categoryName?.toLocaleLowerCase();
  const products = featuredProducts.filter((product) => {
    const matchesSearch =
      !search ||
      [product.name, product.category, product.seller, product.badge]
        .join(" ")
        .toLocaleLowerCase()
        .includes(search);
    const matchesCategory =
      !category || product.category.toLocaleLowerCase() === category;
    return matchesSearch && matchesCategory;
  });

  if (filters.sort === "price-asc") {
    return products.sort((first, second) => first.price - second.price);
  }
  if (filters.sort === "price-desc") {
    return products.sort((first, second) => second.price - first.price);
  }
  return products;
}

function createPageHref(filters: MarketplaceFilters, page: number): string {
  const parameters = new URLSearchParams();
  if (filters.search) {
    parameters.set("search", filters.search);
  }
  if (filters.categoryId) {
    parameters.set("categoryId", filters.categoryId);
  }
  if (filters.condition) {
    parameters.set("condition", filters.condition);
  }
  if (filters.sort !== "newest") {
    parameters.set("sort", filters.sort);
  }
  parameters.set("page", String(page));

  return `/?${parameters.toString()}#featured`;
}

function MarketplaceLoading() {
  return (
    <>
      <section className="section section-categories" id="categories">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A world of good things</p>
              <h2>Start with what you love</h2>
            </div>
          </div>
          <p className="marketplace-loading" role="status" aria-live="polite">
            Loading marketplace categoriesâ€¦
          </p>
        </div>
      </section>
      <section className="section section-featured" id="featured">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A few things we love</p>
              <h2>Worth a closer look</h2>
            </div>
          </div>
          <p className="marketplace-loading" role="status" aria-live="polite">
            Loading listingsâ€¦
          </p>
          <div className="product-grid listing-skeleton-grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="listing-skeleton" key={index} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

async function MarketplaceContent({ searchParams }: HomePageProps) {
  const requestedFilters = parseFilters(await searchParams);
  const categoryResult = await fetchCategories();
  const activeCategories = categoryResult.ok
    ? categoryResult.data.filter((category) => category.isActive)
    : [];
  const validatedCategoryId =
    categoryResult.ok &&
    activeCategories.some((category) => category._id === requestedFilters.categoryId)
      ? requestedFilters.categoryId
      : "";
  const listingResult = await fetchListings({
    page: requestedFilters.page,
    pageSize,
    search: requestedFilters.search,
    categoryId: validatedCategoryId,
    condition: requestedFilters.condition,
    sort: requestedFilters.sort,
  });
  const filters: MarketplaceFilters = categoryResult.ok
    ? { ...requestedFilters, categoryId: validatedCategoryId }
    : listingResult.ok
      ? { ...requestedFilters, categoryId: "" }
      : requestedFilters;
  const categoriesForFilter = categoryResult.ok
    ? activeCategories
    : listingResult.ok
      ? []
      : categories;
  const selectedCategory = categoryResult.ok
    ? activeCategories.find((category) => category._id === filters.categoryId)
    : categories.find((category) => category.id === filters.categoryId);
  const demoProducts = filterDemoProducts(filters, selectedCategory?.name);
  const demoPageProducts = demoProducts.slice(
    (filters.page - 1) * pageSize,
    filters.page * pageSize,
  );
  const categoryNames = new Map<string, string>();

  if (categoryResult.ok) {
    for (const category of activeCategories) {
      categoryNames.set(category._id, category.name);
    }
  } else {
    for (const category of categories) {
      categoryNames.set(category.id, category.name);
    }
  }

  const activeListings = listingResult.ok
    ? listingResult.data.items.filter((listing) => listing.status === "active")
    : [];
  const totalPages = listingResult.ok
    ? listingResult.data.pagination.totalPages
    : Math.ceil(demoProducts.length / pageSize);

  const currentPage =
    totalPages > 0
      ? Math.min(
          listingResult.ok
            ? listingResult.data.pagination.page
            : filters.page,
          totalPages,
        )
      : 1;

  return (
    <>
      {(!categoryResult.ok || !listingResult.ok) && (
        <div
          className="page-container marketplace-notices"
          role="status"
          aria-live="polite"
        >
          {!listingResult.ok && (
            <p className="marketplace-notice">
              Showing sample listings â€” live marketplace data is temporarily
              unavailable.
            </p>
          )}
          {!categoryResult.ok && (
            <p className="marketplace-notice">
              Sample categories are shown because live category data is
              temporarily unavailable.
            </p>
          )}
        </div>
      )}

      <section className="section section-categories" id="categories">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A world of good things</p>
              <h2>Start with what you love</h2>
            </div>
            <a className="text-link" href="#featured">
              See whatâ€™s new <span aria-hidden="true">â†’</span>
            </a>
          </div>
          {categoryResult.ok && activeCategories.length === 0 ? (
            <p className="marketplace-empty">
              No active categories are available right now.
            </p>
          ) : (
            <div className="category-grid">
              {categoryResult.ok
                ? activeCategories.map((category) => (
                    <LiveCategoryCard key={category._id} category={category} />
                  ))
                : categories.map((category) => (
                    <CategoryCard key={category.id} category={category} />
                  ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-featured" id="featured">
        <div className="page-container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A few things we love</p>
              <h2>Worth a closer look</h2>
            </div>
            <a className="text-link" href="#about">
              Discover Bechedaw <span aria-hidden="true">â†’</span>
            </a>
          </div>

          <form
            className="marketplace-filters"
            action="/#featured"
            method="get"
            aria-label="Search and filter marketplace listings"
          >
            <input type="hidden" name="page" value="1" />
            <div className="marketplace-filter-field">
              <label htmlFor="marketplace-search">Search listings</label>
              <input
                id="marketplace-search"
                name="search"
                type="search"
                maxLength={100}
                defaultValue={filters.search}
                placeholder="What are you looking for?"
              />
            </div>
            <div className="marketplace-filter-field">
              <label htmlFor="marketplace-category">Category</label>
              <select
                id="marketplace-category"
                name="categoryId"
                defaultValue={filters.categoryId}
                disabled={!categoryResult.ok && listingResult.ok}
              >
                <option value="">All categories</option>
                {categoriesForFilter.map((category) => (
                  <option
                    key={"_id" in category ? category._id : category.id}
                    value={"_id" in category ? category._id : category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
              {!categoryResult.ok && listingResult.ok && (
                <span className="marketplace-filter-hint">
                  Category filtering is temporarily unavailable.
                </span>
              )}
            </div>
            <div className="marketplace-filter-field">
              <label htmlFor="marketplace-condition">Condition</label>
              <select
                id="marketplace-condition"
                name="condition"
                defaultValue={filters.condition}
              >
                <option value="">Any condition</option>
                {listingConditions.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition === "like-new"
                      ? "Like new"
                      : `${condition[0].toUpperCase()}${condition.slice(1)}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="marketplace-filter-field">
              <label htmlFor="marketplace-sort">Sort by</label>
              <select
                id="marketplace-sort"
                name="sort"
                defaultValue={filters.sort}
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>
            <div className="marketplace-filter-actions">
              <button className="button button-primary" type="submit">
                Apply filters
              </button>
              <Link className="text-link" href="/#featured">
                Clear
              </Link>
            </div>
          </form>

          {listingResult.ok ? (
            activeListings.length > 0 ? (
              <div className="product-grid">
                {activeListings.map((listing) => (
                  <ListingCard
                    key={listing._id}
                    listing={listing}
                    categoryName={
                      categoryNames.get(listing.categoryId) ?? "Category unavailable"
                    }
                  />
                ))}
              </div>
            ) : (
              <p className="marketplace-empty">
                No listings match your search or filters. Try changing or
                clearing your filters.
              </p>
            )
          ) : demoPageProducts.length > 0 ? (
            <div className="product-grid">
              {demoPageProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="marketplace-empty">
              {filters.condition
                ? "Sample listings do not include condition data, so there are no sample results for this condition."
                : "No sample listings match your search or filters. Try changing or clearing your filters."}
            </p>
          )}

          {totalPages > 0 && (totalPages > 1 || currentPage > 1) && (
            <nav className="marketplace-pagination" aria-label="Listing pages">
              {currentPage > 1 ? (
                <Link
                  className="pagination-link"
                  href={createPageHref(
                    filters,
                    currentPage - 1,
                  )}
                  rel="prev"
                >
                  Previous
                </Link>
              ) : (
                <span className="pagination-link pagination-link-disabled">
                  Previous
                </span>
              )}
              <span aria-current="page">
                Page {currentPage} of {totalPages}
              </span>
              {currentPage < totalPages ? (
                <Link
                  className="pagination-link"
                  href={createPageHref(filters, currentPage + 1)}
                  rel="next"
                >
                  Next
                </Link>
              ) : (
                <span className="pagination-link pagination-link-disabled">
                  Next
                </span>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}

export default function Home({ searchParams }: HomePageProps) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content">
        <section className="hero-section" id="home">
          <div className="page-container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot" aria-hidden="true" />
                A marketplace with a little more meaning
              </p>
              <h1>
                Find good things.
                <br />
                <span>Feel good about it.</span>
              </h1>
              <p className="hero-description">
                Meet the makers, neighbors, and small businesses behind the
                things you love. Your next great find is closer than you think.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#featured">
                  Explore the marketplace
                  <span aria-hidden="true">â†—</span>
                </a>
                <a className="text-link" href="#about">
                  Get to know Bechedaw
                </a>
              </div>
              <div className="community-note">
                <div className="avatar-stack" aria-hidden="true">
                  <span>M</span>
                  <span>A</span>
                  <span>S</span>
                </div>
                <p>
                  <strong>Good finds, good people.</strong>
                  <br />
                  Made for your community.
                </p>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="hero-sun" aria-hidden="true" />
              <div className="hero-art">
                <span className="hero-art-spark hero-art-spark-one" aria-hidden="true">
                  âœ³
                </span>
                <span className="hero-art-spark hero-art-spark-two" aria-hidden="true">
                  âœ¦
                </span>
                <span className="hero-art-object" aria-hidden="true">
                  ðŸª‘
                </span>
                <span className="hero-art-caption">A little character for home</span>
              </div>
              <div className="floating-card">
                <span className="floating-card-icon" aria-hidden="true">
                  âœ³
                </span>
                <div>
                  <p className="floating-card-label">Thoughtfully found</p>
                  <p className="floating-card-title">Made to be kept</p>
                </div>
              </div>
              <span className="hero-sticker" aria-hidden="true">
                Shop small
                <br />
                find special
              </span>
            </div>
          </div>
        </section>

        <Suspense fallback={<MarketplaceLoading />}>
          <MarketplaceContent searchParams={searchParams} />
        </Suspense>

        <section
          className="section section-about"
          id="about"
          aria-labelledby="about-heading"
        >
          <div className="page-container about-panel">
            <div className="about-mark" aria-hidden="true">
              B.
            </div>
            <div className="about-copy">
              <p className="eyebrow">More than a marketplace</p>
              <h2 id="about-heading">Every find has a story.</h2>
              <p>
                Bechedaw brings great things and the people behind them a
                little closer. Weâ€™re just getting started.
              </p>
            </div>
            <a className="button button-light" href="#home">
              Back to the top <span aria-hidden="true">â†‘</span>
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
