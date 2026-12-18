import {
  Bike,
  Camera,
  CarFront,
  Clapperboard,
  Coffee,
  Compass,
  Dices,
  Flame,
  GraduationCap,
  HeartPulse,
  Martini,
  MessagesSquare,
  Mountain,
  Music,
  Palette,
  PawPrint,
  ShoppingBag,
  Smile,
  Trophy,
  Utensils,
} from "lucide-react";

export const EVENT_CATEGORIES = [
  { id: "coffee-cafes", label: "Coffee & Cafés", icon: Coffee },
  { id: "restaurants-dining", label: "Restaurants & Dining", icon: Utensils },
  { id: "bars-nightlife", label: "Bars & Nightlife", icon: Martini },
  { id: "live-music-concerts", label: "Live Music & Concerts", icon: Music },
  { id: "arts-exhibitions", label: "Arts & Exhibitions", icon: Palette },
  { id: "cinema-theater", label: "Cinema & Theater", icon: Clapperboard },
  { id: "games-quizzes", label: "Games & Quizzes", icon: Dices },
  { id: "city-walks-sightseeing", label: "City Walks & Sightseeing", icon: Camera },
  { id: "hiking-nature", label: "Hiking & Nature", icon: Mountain },
  { id: "sports-team-games", label: "Sports & Team Games", icon: Trophy },
  { id: "running-cycling", label: "Running & Cycling", icon: Bike },
  { id: "yoga-wellness", label: "Yoga & Wellness", icon: HeartPulse },
  { id: "workshops-learning", label: "Workshops & Learning", icon: GraduationCap },
  { id: "language-networking", label: "Language & Networking", icon: MessagesSquare },
  { id: "shopping-markets", label: "Shopping & Markets", icon: ShoppingBag },
  { id: "pets-dog-walks", label: "Pets & Dog Walks", icon: PawPrint },
  { id: "travel-rideshare", label: "Travel & Rideshare", icon: CarFront },
  { id: "other", label: "Other", icon: Smile },
];

export const EVENT_TYPES = EVENT_CATEGORIES.map((category) => category.label);

function toLookupKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

const CATEGORY_BY_KEY = new Map();
for (const category of EVENT_CATEGORIES) {
  CATEGORY_BY_KEY.set(toLookupKey(category.id), category);
  CATEGORY_BY_KEY.set(toLookupKey(category.label), category);
}

const LEGACY_CATEGORY_ALIASES = {
  fooddrinks: { label: "Restaurants & Dining", icon: Utensils },
  food: { label: "Restaurants & Dining", icon: Utensils },
  nightlife: { label: "Bars & Nightlife", icon: Martini },
  drink: { label: "Bars & Nightlife", icon: Martini },
  party: { label: "Bars & Nightlife", icon: Flame },
  outdooractive: { label: "Hiking & Nature", icon: Mountain },
  sightseeing: { label: "City Walks & Sightseeing", icon: Camera },
  photo: { label: "City Walks & Sightseeing", icon: Camera },
  entertainment: { label: "Live Music & Concerts", icon: Music },
  music: { label: "Live Music & Concerts", icon: Music },
  shopping: { label: "Shopping & Markets", icon: ShoppingBag },
  wellness: { label: "Yoga & Wellness", icon: HeartPulse },
  sport: { label: "Sports & Team Games", icon: Trophy },
  social: { label: "Coffee & Cafés", icon: Coffee },
  coffee: { label: "Coffee & Cafés", icon: Coffee },
  drinkcoffee: { label: "Coffee & Cafés", icon: Coffee },
  rideshare: { label: "Travel & Rideshare", icon: CarFront },
  travel: { label: "Travel & Rideshare", icon: Compass },
};

export function getEventCategoryIcon(category) {
  const key = toLookupKey(category);
  if (!key) return Smile;

  const match = CATEGORY_BY_KEY.get(key);
  if (match) return match.icon;

  return LEGACY_CATEGORY_ALIASES[key]?.icon || Smile;
}

export function resolveCanonicalCategoryLabel(category) {
  const key = toLookupKey(category);
  if (!key) return "";

  const match = CATEGORY_BY_KEY.get(key);
  if (match) return match.label;

  return LEGACY_CATEGORY_ALIASES[key]?.label || String(category).trim();
}

export function matchesEventCategory(eventCategory, filterCategory) {
  if (!filterCategory) return true;
  const targetKey = toLookupKey(filterCategory);
  if (!targetKey) return true;

  const eventKey = toLookupKey(eventCategory);
  if (!eventKey) return false;
  if (eventKey === targetKey) return true;

  return toLookupKey(resolveCanonicalCategoryLabel(eventCategory)) === targetKey;
}
