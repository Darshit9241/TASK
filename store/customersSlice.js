import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  customers: [],
};

// Helper to find any node (customer or nested child) by id
function findNodeById(customers, id) {
  for (const customer of customers) {
    if (customer.id === id) return customer;
    const foundInChildren = findNodeByIdInChildren(customer.children || [], id);
    if (foundInChildren) return foundInChildren;
  }
  return null;
}

function findNodeByIdInChildren(children, id) {
  for (const child of children) {
    if (child.id === id) return child;
    const found = findNodeByIdInChildren(child.children || [], id);
    if (found) return found;
  }
  return null;
}

// Helper to find the parent that directly contains a child with childId
function findParentOfChildId(customers, childId) {
  for (const customer of customers) {
    if ((customer.children || []).some((ch) => ch.id === childId)) {
      return customer;
    }
    const parentInChildren = findParentOfChildIdInChildren(customer.children || [], childId);
    if (parentInChildren) return parentInChildren;
  }
  return null;
}

function findParentOfChildIdInChildren(children, childId) {
  for (const child of children) {
    if ((child.children || []).some((ch) => ch.id === childId)) {
      return child;
    }
    const found = findParentOfChildIdInChildren(child.children || [], childId);
    if (found) return found;
  }
  return null;
}

const customersSlice = createSlice({
  name: "customers",
  initialState,
  reducers: {
    setCustomers(state, action) {
      state.customers = Array.isArray(action.payload) ? action.payload : [];
    },
    updateCustomer(state, action) {
      const { id, updates } = action.payload;
      const customer = state.customers.find((c) => c.id === id);
      if (customer) {
        customer.firstName = updates.firstName ?? customer.firstName;
        customer.lastName = updates.lastName ?? customer.lastName;
        customer.email = updates.email ?? customer.email;
        customer.contact = updates.contact ?? customer.contact;
      }
    },
    deleteCustomer(state, action) {
      const id = action.payload;
      state.customers = state.customers.filter((c) => c.id !== id);
    },
    addCustomer: {
      reducer(state, action) {
        state.customers.push(action.payload);
      },
      prepare(customer) {
        const id = nanoid();
        return {
          payload: {
            id,
            firstName: customer.firstName,
            lastName: customer.lastName,
            email: customer.email,
            contact: customer.contact,
            children: [],
          },
        };
      },
    },
    addChild: {
      reducer(state, action) {
        const { parentId, child } = action.payload;
        const parentNode = findNodeById(state.customers, parentId);
        if (parentNode) {
          if (!Array.isArray(parentNode.children)) parentNode.children = [];
          parentNode.children.push(child);
        }
      },
      prepare({ parentId, child }) {
        return {
          payload: {
            parentId,
            child: {
              id: nanoid(),
              firstName: child.firstName,
              lastName: child.lastName,
              email: child.email,
              contact: child.contact,
              children: [],
            },
          },
        };
      },
    },
    updateChild(state, action) {
      const { childId, updates } = action.payload;
      const child = findNodeById(state.customers, childId);
      if (!child) return;
      child.firstName = updates.firstName ?? child.firstName;
      child.lastName = updates.lastName ?? child.lastName;
      child.email = updates.email ?? child.email;
      child.contact = updates.contact ?? child.contact;
    },
    deleteChild(state, action) {
      const { childId } = action.payload;
      const directParent = findParentOfChildId(state.customers, childId);
      if (!directParent || !Array.isArray(directParent.children)) return;
      directParent.children = directParent.children.filter((ch) => ch.id !== childId);
    },
  },
});

export const { setCustomers, addCustomer, addChild, updateCustomer, deleteCustomer, updateChild, deleteChild } = customersSlice.actions;
export default customersSlice.reducer;

