import api, { USE_MOCK, mockRequest } from "./api";
import { mockCustomers } from "../data/mockCustomers";
import { mockOrders } from "../data/mockOrders";

const ADDRESS_STORAGE_KEY = "nivaas_saved_addresses";

const DEFAULT_ADDRESSES = [
  {
    _id: "addr-1",
    label: "Home",
    fullName: "Ananya Sharma",
    phone: "9820145101",
    line1: "402 Sea Breeze, Pali Hill",
    line2: "Bandra West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
    isDefault: true,
  },
  {
    _id: "addr-2",
    label: "Office",
    fullName: "Ananya Sharma",
    phone: "9820145101",
    line1: "Level 8, One BKC, Bandra Kurla Complex",
    line2: "",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400051",
    isDefault: false,
  },
];

let customersStore = [...mockCustomers];

function readSavedAddresses() {
  try {
    const raw = localStorage.getItem(ADDRESS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_ADDRESSES;
  } catch {
    return DEFAULT_ADDRESSES;
  }
}

function writeSavedAddresses(list) {
  try {
    localStorage.setItem(ADDRESS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export async function getAddresses() {
  if (!USE_MOCK) {
    const { data } = await api.get("/users/addresses");
    return data;
  }
  return mockRequest(() => readSavedAddresses());
}

export async function addAddress(address) {
  if (!USE_MOCK) {
    const { data } = await api.post("/users/addresses", address);
    return data;
  }
  return mockRequest(() => {
    const list = readSavedAddresses();
    const newAddr = { ...address, _id: `addr-${Date.now()}` };
    const updated = newAddr.isDefault
      ? [newAddr, ...list.map((a) => ({ ...a, isDefault: false }))]
      : [...list, newAddr];
    writeSavedAddresses(updated);
    return newAddr;
  });
}

export async function updateAddress(id, address) {
  if (!USE_MOCK) {
    const { data } = await api.put(`/users/addresses/${id}`, address);
    return data;
  }
  return mockRequest(() => {
    const list = readSavedAddresses();
    const updated = list.map((a) => {
      if (a._id === id) return { ...a, ...address };
      return address.isDefault ? { ...a, isDefault: false } : a;
    });
    writeSavedAddresses(updated);
    return updated.find((a) => a._id === id);
  });
}

export async function deleteAddress(id) {
  if (!USE_MOCK) {
    const { data } = await api.delete(`/users/addresses/${id}`);
    return data;
  }
  return mockRequest(() => {
    const list = readSavedAddresses().filter((a) => a._id !== id);
    writeSavedAddresses(list);
    return { deleted: true };
  });
}

// Admin customer endpoints
export async function getCustomers() {
  if (!USE_MOCK) {
    const { data } = await api.get("/users/customers");
    return data;
  }
  return mockRequest(() => [...customersStore]);
}

export async function getCustomerDetails(id) {
  if (!USE_MOCK) {
    const { data } = await api.get(`/users/customers/${id}`);
    return data;
  }
  return mockRequest(() => {
    const customer = customersStore.find((c) => c._id === id);
    const orders = mockOrders.filter((o) => o.customerId === id);
    return { customer, orders };
  });
}

/**
 * Toggle customer active status (flagged in UI as dependent on backend support).
 */
export async function toggleCustomerStatus(id) {
  if (!USE_MOCK) {
    const { data } = await api.put(`/users/customers/${id}/status`);
    return data;
  }
  return mockRequest(() => {
    const idx = customersStore.findIndex((c) => c._id === id);
    if (idx === -1) throw new Error("Customer not found");
    customersStore[idx] = {
      ...customersStore[idx],
      isActive: !customersStore[idx].isActive,
    };
    return customersStore[idx];
  });
}
