import { configureStore } from "@reduxjs/toolkit";
import customersReducer from "./customersSlice";

const STORAGE_KEY = "customersState";

function loadState() {
  if (typeof window === "undefined") return undefined;
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) return undefined;
    const parsed = JSON.parse(serialized);
    if (!parsed || typeof parsed !== "object") return undefined;
    return parsed;
  } catch {
    return undefined;
  }
}

function saveState(state) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // ignore write errors
  }
}

export const store = configureStore({
  reducer: {
    customers: customersReducer,
  },
});

if (typeof window !== "undefined") {
  const persisted = loadState();
  if (persisted && persisted.customers) {
    // dynamic import to avoid cycle
    import("./customersSlice").then(({ setCustomers }) => {
      store.dispatch(setCustomers(persisted.customers.customers || []));
    });
  }

  store.subscribe(() => {
    const state = store.getState();
    saveState({ customers: state.customers });
  });
}

export const selectCustomers = (state) => state.customers.customers;

