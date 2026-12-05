import api, { USE_MOCK, mockRequest } from "./api";
import { mockReviews } from "../data/mockReviews";

let reviewsStore = [...mockReviews];

export async function getProductReviews(productId) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/reviews/product/${productId}`);
    return data;
  }

  return mockRequest(() =>
    reviewsStore.filter((r) => r.productId === productId && r.status === "approved")
  );
}

export async function createReview(payload) {
  if (!USE_MOCK) {
    const { data } = await api.post("/reviews", payload);
    return data;
  }

  return mockRequest(() => {
    const created = {
      _id: `rev-${Date.now()}`,
      status: "approved",
      createdAt: new Date().toISOString(),
      ...payload,
    };
    reviewsStore = [created, ...reviewsStore];
    return created;
  });
}

export async function getAllReviews() {
  if (!USE_MOCK) {
    const { data } = await api.get("/reviews");
    return data;
  }
  return mockRequest(() => [...reviewsStore]);
}

export async function updateReviewStatus(id, status) {
  if (!USE_MOCK) {
    const { data } = await api.put(`/reviews/${id}`, { status });
    return data;
  }
  return mockRequest(() => {
    const idx = reviewsStore.findIndex((r) => r._id === id);
    if (idx === -1) throw new Error("Review not found");
    reviewsStore[idx] = { ...reviewsStore[idx], status };
    return reviewsStore[idx];
  });
}

export async function deleteReview(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  }
  return mockRequest(() => {
    reviewsStore = reviewsStore.filter((r) => r._id !== id);
    return { deleted: true };
  });
}
