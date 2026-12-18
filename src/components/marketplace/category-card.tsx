import type { Category } from "@/types/marketplace";

type CategoryCardProps = {
  category: Category;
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
