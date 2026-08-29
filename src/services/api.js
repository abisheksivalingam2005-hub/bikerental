import { fallbackBikes } from "../data/fallbackBikes.js";

const DUMMY_API_URL = "https://dummyjson.com/products?limit=24";

// Motorcycle types and curated engine specs for transforming generic API products
const BIKE_TYPES = ["Cruiser", "Sports", "Scooter", "Commuter", "Adventure"];
const ENGINE_SPECS = ["125 CC", "150 CC", "200 CC", "250 CC", "350 CC", "500 CC"];
const CURATED_IMAGES = [
  "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1571188654249-7a921c197071?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1615172282427-9a57ef2d142e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1558980664-769d59546b3d?auto=format&fit=crop&w=800&q=80"
];

/**
 * Transforms DummyJSON product items into professional bike rental entities.
 */
function transformProductToBike(product, index) {
  const typeIndex = (product.id || index) % BIKE_TYPES.length;
  const engineIndex = (product.id || index) % ENGINE_SPECS.length;
  const imageIndex = index % CURATED_IMAGES.length;

  // Derive realistic rental price (₹500 - ₹1400)
  const basePrice = Math.round((product.price ? product.price * 15 : 800) / 50) * 50;
  const finalPrice = Math.max(500, Math.min(basePrice, 1600));

  // Determine availability (most available, few booked)
  const isAvailable = (product.id % 5) !== 0;

  return {
    id: `api-bike-${product.id}`,
    name: product.title.length > 28 ? `${product.title.slice(0, 25)}...` : product.title,
    brand: product.brand || (index % 2 === 0 ? "Yamaha" : "Royal Enfield"),
    type: BIKE_TYPES[typeIndex],
    engine: ENGINE_SPECS[engineIndex],
    fuel: "Petrol",
    pricePerDay: finalPrice,
    image: CURATED_IMAGES[imageIndex], // Use curated high-res motorcycle photography
    thumbnail: product.thumbnail,
    description: product.description || "High performance bike for seamless commuting and weekend highway trips.",
    available: isAvailable,
    mileage: `${35 + (index % 25)} km/l`,
    topSpeed: `${100 + (index % 50)} km/h`,
    rating: Number((4.3 + ((product.id % 7) * 0.1)).toFixed(1))
  };
}

/**
 * Fetches bikes from DummyJSON and transforms them into bike rental objects.
 * Falls back safely to fallbackBikes if network or API error occurs.
 */
export async function getBikes() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(DUMMY_API_URL, {
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!data || !Array.isArray(data.products) || data.products.length === 0) {
      throw new Error("Invalid or empty data received from API");
    }

    const transformedBikes = data.products.slice(0, 12).map((prod, idx) => transformProductToBike(prod, idx));

    return {
      bikes: transformedBikes,
      isFallback: false,
      error: null
    };
  } catch (error) {
    console.warn("BikeRide API Fetch failed, falling back to local dataset:", error.message);
    return {
      bikes: fallbackBikes,
      isFallback: true,
      error: "Unable to load live bike data."
    };
  }
}

/**
 * Retrieve a single bike by its ID from memory or fallback data
 */
export async function getBikeById(id, currentBikesList = []) {
  if (!id) return null;

  // Search in current active list first
  const foundInList = currentBikesList.find((b) => String(b.id) === String(id));
  if (foundInList) return foundInList;

  // Search in fallback data
  const foundInFallback = fallbackBikes.find((b) => String(b.id) === String(id));
  if (foundInFallback) return foundInFallback;

  // Try fetching list if not found
  try {
    const res = await getBikes();
    return res.bikes.find((b) => String(b.id) === String(id)) || fallbackBikes[0];
  } catch {
    return fallbackBikes[0];
  }
}
