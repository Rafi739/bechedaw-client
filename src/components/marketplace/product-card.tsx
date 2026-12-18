import type { Product } from "@/types/marketplace";

type ProductCardProps = {
  product: Product;
};

const priceFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0,
});

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <div className={`product-art product-art-${product.artwork}`}>
        <span className="product-art-emoji" aria-hidden="true">
          {product.icon}
        </span>
        <span className="product-badge">{product.badge}</span>
        <span className="product-art-label">{product.artLabel}</span>
      </div>
      <div className="product-details">
        <p className="product-category">{product.category}</p>
        <div className="product-title-row">
          <h3>{product.name}</h3>
          <span className="product-price">{priceFormatter.format(product.price)}</span>
        </div>
        <p className="product-seller">
          <span aria-hidden="true">✦</span> {product.seller}
        </p>
      </div>
    </article>
  );
}
