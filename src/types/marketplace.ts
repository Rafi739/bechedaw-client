export type CategoryIconTone =
  | "tone-peach"
  | "tone-lilac"
  | "tone-green"
  | "tone-yellow"
  | "tone-blue";

export type Category = {
  id: string;
  name: string;
  icon: string;
  iconTone: CategoryIconTone;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  seller: string;
  badge: string;
  icon: string;
  artLabel: string;
  artwork: "chair" | "bag" | "headphones" | "vase";
};
