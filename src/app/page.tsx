import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CategoryCard } from "@/components/marketplace/category-card";
import { ProductCard } from "@/components/marketplace/product-card";
import { categories, featuredProducts } from "@/lib/marketplace-data";

export default function Home() {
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
                  <span aria-hidden="true">↗</span>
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
                  ✳
                </span>
                <span className="hero-art-spark hero-art-spark-two" aria-hidden="true">
                  ✦
                </span>
                <span className="hero-art-object" aria-hidden="true">
                  🪑
                </span>
                <span className="hero-art-caption">A little character for home</span>
              </div>
              <div className="floating-card">
                <span className="floating-card-icon" aria-hidden="true">
                  ✳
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

        <section className="section section-categories" id="categories">
          <div className="page-container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">A world of good things</p>
                <h2>Start with what you love</h2>
              </div>
              <a className="text-link" href="#featured">
                See what’s new <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="category-grid">
              {categories.map((category) => (
                <CategoryCard key={category.name} category={category} />
              ))}
            </div>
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
                Discover Bechedaw <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.name} product={product} />
              ))}
            </div>
          </div>
        </section>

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
                little closer. We’re just getting started.
              </p>
            </div>
            <a className="button button-light" href="#home">
              Back to the top <span aria-hidden="true">↑</span>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
