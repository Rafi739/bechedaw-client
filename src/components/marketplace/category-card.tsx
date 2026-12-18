import type { Category } from "@/types/marketplace";
import type { ApiCategory } from "@/types/marketplace-api";

type CategoryCardProps = {
  category: Category;
};

type LiveCategoryCardProps = {
  category: ApiCategory;
};

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <article className="category-card">
      <span className={`category-icon ${category.iconTone}`} aria-hidden="true">
        {category.icon}
      </span>
      <h3 className="category-name">{category.name}</h3>
    </article>
  );
}

export function LiveCategoryCard({ category }: LiveCategoryCardProps) {
  return (
    <article className="category-card">
      <span className="category-icon tone-green" aria-hidden="true">
        {category.name.slice(0, 1).toUpperCase()}
      </span>
      <h3 className="category-name">{category.name}</h3>
    </article>
  );
}
