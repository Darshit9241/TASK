import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";
import { useState, useEffect, Fragment } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCustomers } from "@/store";
import { deleteCustomer, deleteChild } from "@/store/customersSlice";
import CustomerModal from "@/components/CustomerModal";
import ChildModal from "@/components/ChildModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function Home() {
  const dispatch = useDispatch();
  const customers = useSelector(selectCustomers);
  const [isCustomerOpen, setCustomerOpen] = useState(false);
  const [isChildOpen, setChildOpen] = useState(false);
  const [activeParentId, setActiveParentId] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [editingChild, setEditingChild] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function openAddCustomer() {
    setEditingCustomer(null);
    setCustomerOpen(true);
  }

  function openAddChild(parentId) {
    setActiveParentId(parentId);
    setEditingChild(null);
    setChildOpen(true);
  }

  function openEditCustomer(customer) {
    setEditingCustomer(customer);
    setCustomerOpen(true);
  }

  function openEditChild(child) {
    setActiveParentId(null);
    setEditingChild(child);
    setChildOpen(true);
  }

  function onDeleteCustomer(id) {
    if (confirm("Delete this customer?")) {
      dispatch(deleteCustomer(id));
    }
  }

  function onDeleteChild(childId) {
    if (confirm("Delete this child?")) {
      dispatch(deleteChild({ childId }));
    }
  }

  function ChildrenTable({ nodes }) {
    return (
      <table className="w-full border border-black/10">
        <thead className="bg-black/5">
          <tr>
            <th className="text-left p-2">Name</th>
            <th className="text-left p-2">Email</th>
            <th className="text-left p-2">Contact</th>
            <th className="text-left p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map((node) => (
            <Fragment key={node.id}>
              <tr className="border-t">
                <td className="p-2">{node.firstName} {node.lastName}</td>
                <td className="p-2">{node.email}</td>
                <td className="p-2">{node.contact}</td>
                <td className="p-2 space-x-2">
                  <button
                    className="inline-flex items-center gap-1 border rounded px-2 py-1"
                    onClick={() => openAddChild(node.id)}
                    title="Add child"
                    aria-label="Add child"
                  >
                    <span>+</span>
                  </button>
                  <button
                    className="inline-flex items-center gap-1 border rounded px-2 py-1"
                    onClick={() => openEditChild(node)}
                    title="Edit"
                    aria-label="Edit"
                  >
                    <span>✎</span>
                  </button>
                  <button
                    className="inline-flex items-center gap-1 border rounded px-2 py-1"
                    onClick={() => onDeleteChild(node.id)}
                    title="Delete"
                    aria-label="Delete"
                  >
                    <span>🗑</span>
                  </button>
                </td>
              </tr>
              {Array.isArray(node.children) && node.children.length > 0 && (
                <tr className="bg-black/2 border-t">
                  <td colSpan={5} className="p-0">
                    <div className="p-2">
                      <div className="text-sm font-semibold mb-2">Children</div>
                      <ChildrenTable nodes={node.children} />
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen p-6`}>
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Image className="dark:invert" src="/next.svg" alt="Next.js" width={120} height={28} />
          <span className="text-xl font-semibold">Customers</span>
        </div>
        <button onClick={openAddCustomer} className="bg-black text-white rounded px-4 py-2">Add Customer</button>
      </header>

      <section>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-black/10">
            <thead className="bg-black/5">
              <tr>
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Email</th>
                <th className="text-left p-2">Contact</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!mounted && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-black/60">Loading…</td>
                </tr>
              )}
              {mounted && customers.map((c) => (
                <Fragment key={c.id}>
                  <tr className="border-t">
                    <td className="p-2">{c.firstName} {c.lastName}</td>
                    <td className="p-2">{c.email}</td>
                    <td className="p-2">{c.contact}</td>
                    <td className="p-2 space-x-2">
                      <button
                        className="inline-flex items-center gap-1 border rounded px-2 py-1"
                        onClick={() => openAddChild(c.id)}
                        title="Add child"
                        aria-label="Add child"
                      >
                        <span>+</span>
                        {/* <span className="hidden sm:inline">Add Child</span> */}
                      </button>
                      <button
                        className="inline-flex items-center gap-1 border rounded px-2 py-1"
                        onClick={() => openEditCustomer(c)}
                        title="Edit customer"
                        aria-label="Edit customer"
                      >
                        <span>✎</span>
                        {/* <span className="hidden sm:inline">Edit</span> */}
                      </button>
                      <button
                        className="inline-flex items-center gap-1 border rounded px-2 py-1"
                        onClick={() => onDeleteCustomer(c.id)}
                        title="Delete customer"
                        aria-label="Delete customer"
                      >
                        <span>🗑</span>
                        {/* <span className="hidden sm:inline">Delete</span> */}
                      </button>
                    </td>
                  </tr>
                  {c.children.length > 0 && (
                    <tr className="bg-black/2 border-t">
                      <td colSpan={5} className="p-0">
                        <div className="p-2">
                          <div className="text-sm font-semibold mb-2">Children</div>
                          <ChildrenTable nodes={c.children} />
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {mounted && customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-black/60">No customers yet. Click "Add Customer".</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <CustomerModal isOpen={isCustomerOpen} onClose={() => setCustomerOpen(false)} editingCustomer={editingCustomer} />
      <ChildModal isOpen={isChildOpen} onClose={() => setChildOpen(false)} parentId={activeParentId} editingChild={editingChild} />
    </div>
  );
}
