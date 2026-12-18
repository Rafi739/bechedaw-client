import type { Category, Product } from "@/types/marketplace";

export const categories: Category[] = [
  { id: "home-living", name: "Home & living", icon: "⌂", iconTone: "tone-peach" },
  { id: "style", name: "Style", icon: "✳", iconTone: "tone-lilac" },
  { id: "handmade", name: "Handmade", icon: "✿", iconTone: "tone-green" },
  { id: "accessories", name: "Accessories", icon: "◌", iconTone: "tone-yellow" },
  {
    id: "everyday-finds",
    name: "Everyday finds",
    icon: "✦",
    iconTone: "tone-blue",
  },
];

export const featuredProducts: Product[] = [
  {
    id: "sunday-lounge-chair",
    name: "Sunday lounge chair",
    category: "Home & living",
    price: 8400,
    seller: "The Good Wood Studio",
    badge: "Made with care",
    icon: "🪑",
    artLabel: "A seat for slow Sundays",
    artwork: "chair",
  },
  {
    id: "everyday-carryall",
    name: "Everyday carryall",
    category: "Accessories",
    price: 2200,
    seller: "Mela Workshop",
    badge: "Small-batch",
    icon: "👜",
    artLabel: "Room for your day",
    artwork: "bag",
  },
  {
    id: "soft-days-headphones",
    name: "Soft days headphones",
    category: "Everyday finds",
    price: 3600,
    seller: "Stereo & Co.",
    badge: "Community pick",
    icon: "🎧",
    artLabel: "Find your own rhythm",
    artwork: "headphones",
  },
  {
    id: "little-ritual-vase",
    name: "Little ritual vase",
    category: "Handmade",
    price: 1450,
    seller: "Clay Sunday",
    badge: "Hand-finished",
    icon: "🏺",
    artLabel: "Made for a little color",
    artwork: "vase",
  },
];
