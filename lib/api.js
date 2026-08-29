// ========================
// IMPORT LOCAL DATA
// ========================
import { categories, testimonials, faqs, heroBanners } from "./data";

// ========================
// BASE CONFIG
// ========================

const BASE_MAIN = process.env.NEXT_PUBLIC_API_MAIN;
const BASE_ORDERS = process.env.NEXT_PUBLIC_API_ORDERS;

const PRODUCTS_API = `${BASE_MAIN}/products`;
const USERS_API = `${BASE_MAIN}/users`;
const ORDERS_API = `${BASE_ORDERS}/orders`;

// ========================
// HELPER (FIX IMAGES BUG)
// ========================

function normalizeProduct(product) {
  return {
    ...product,
    images: Array.isArray(product.images)
      ? product.images
      : typeof product.images === "string"
      ? product.images.split(",").map((img) => img.trim())
      : [],
  };
}

// ========================
// PRODUCTS
// ========================

export async function fetchProducts(params = {}) {
  const res = await fetch(PRODUCTS_API);
  let result = await res.json();

  // 💥 нормализуем все продукты
  result = result.map(normalizeProduct);

  if (params.category && params.category !== "all") {
    result = result.filter((p) => p.category === params.category);
  }

  if (params.minPrice) {
    result = result.filter((p) => p.price >= Number(params.minPrice));
  }

  if (params.maxPrice) {
    result = result.filter((p) => p.price <= Number(params.maxPrice));
  }

  if (params.search) {
    const searchLower = params.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.title?.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower)
    );
  }

  switch (params.sort) {
    case "price-low":
      result.sort((a, b) => a.price - b.price);
      break;
    case "price-high":
      result.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    case "newest":
      result.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      break;
  }

  const page = Number(params.page) || 1;
  const limit = Number(params.limit) || 1000;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: result.slice(start, end),
    total: result.length,
    page,
    totalPages: Math.ceil(result.length / limit),
  };
}

export async function fetchProductById(id) {
  const res = await fetch(`${PRODUCTS_API}/${id}`);
  if (!res.ok) return null;

  const product = await res.json();
  return normalizeProduct(product);
}

export async function addProduct(product) {
  const res = await fetch(PRODUCTS_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...product,
      images: Array.isArray(product.images)
        ? product.images
        : typeof product.images === "string"
        ? product.images.split(",").map((img) => img.trim())
        : [],
      createdAt: new Date().toISOString(),
    }),
  });

  return await res.json();
}

export async function updateProduct(id, updatedData) {
  const res = await fetch(`${PRODUCTS_API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...updatedData,
      images: Array.isArray(updatedData.images)
        ? updatedData.images
        : typeof updatedData.images === "string"
        ? updatedData.images.split(",").map((img) => img.trim())
        : [],
    }),
  });

  if (!res.ok) throw new Error("Failed to update product");

  return await res.json();
}

export async function deleteProduct(id) {
  const res = await fetch(`${PRODUCTS_API}/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) throw new Error("Failed to delete product");

  return true;
}

// ========================
// FEATURED & BEST SELLERS
// ========================

export async function fetchFeaturedProducts() {
  const res = await fetch(PRODUCTS_API);
  const products = (await res.json()).map(normalizeProduct);
  return products.filter((p) => p.isNew).slice(0, 4);
}

export async function fetchBestSellers() {
  const res = await fetch(PRODUCTS_API);
  const products = (await res.json()).map(normalizeProduct);

  return [...products]
    .sort((a, b) => (b.reviews || 0) - (a.reviews || 0))
    .slice(0, 4);
}

// ========================
// STATIC DATA
// ========================

export async function fetchCategories() {
  return categories;
}

export async function fetchTestimonials() {
  return testimonials;
}

export async function fetchFaqs() {
  return faqs;
}

export async function fetchHeroBanners() {
  return heroBanners;
}

// ========================
// USERS
// ========================

export async function registerUser(user) {
  const res = await fetch(USERS_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...user,
      createdAt: new Date().toISOString(),
    }),
  });

  return await res.json();
}

export async function fetchUsers() {
  const res = await fetch(USERS_API);
  return await res.json();
}

export async function deleteUser(id) {
  try {
    const res = await fetch(`${USERS_API}/${id}`, {
      method: "DELETE",
    });

    return res.ok;
  } catch (err) {
    console.warn("deleteUser failed:", err);
    return false;
  }
}

// ========================
// ORDERS (FIXED 🔥)
// ========================

export async function createOrder(orderData) {
  const res = await fetch(ORDERS_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...orderData,
      createdAt: new Date().toISOString(),
      status: "pending",
    }),
  });

  return await res.json();
}

export async function fetchOrders() {
  const res = await fetch(ORDERS_API);
  return await res.json();
}

export async function deleteOrder(id) {
  await fetch(`${ORDERS_API}/${id}`, {
    method: "DELETE",
  });
}

// ========================
// REVIEWS
// ========================

export async function addReview(productId, review) {
  const product = await fetchProductById(productId);
  if (!product) return null;

  const reviewsList = Array.isArray(product.reviews_list) ? product.reviews_list : [];
  const newReview = {
    id: Date.now().toString(),
    ...review,
    createdAt: new Date().toISOString(),
  };
  const updatedList = [...reviewsList, newReview];

  // пересчитываем рейтинг
  const avgRating = updatedList.reduce((sum, r) => sum + r.rating, 0) / updatedList.length;

  const updated = await updateProduct(productId, {
    ...product,
    reviews_list: updatedList,
    reviews: updatedList.length,
    rating: Math.round(avgRating * 10) / 10,
  });

  return updated;
}

export async function deleteReview(productId, reviewId) {
  const product = await fetchProductById(productId);
  if (!product) return null;

  const reviewsList = (product.reviews_list || []).filter((r) => r.id !== reviewId);
  const avgRating = reviewsList.length
    ? reviewsList.reduce((sum, r) => sum + r.rating, 0) / reviewsList.length
    : 0;

  return await updateProduct(productId, {
    ...product,
    reviews_list: reviewsList,
    reviews: reviewsList.length,
    rating: Math.round(avgRating * 10) / 10,
  });
}

// ========================
// SUBSCRIBERS
// ========================

const SUBSCRIBERS_API = process.env.NEXT_PUBLIC_SUBSCRIBERS_API;

export async function fetchSubscribers() {
  const res = await fetch(SUBSCRIBERS_API);
  return await res.json();
}

export async function deleteSubscriber(id) {
  try {
    const res = await fetch(`${SUBSCRIBERS_API}/${id}`, { method: "DELETE" });
    return res.ok;
  } catch {
    return false;
  }
}