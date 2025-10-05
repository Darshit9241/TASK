import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { addCustomer, updateCustomer } from "@/store/customersSlice";

export default function CustomerModal({ isOpen, onClose, editingCustomer }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contact: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingCustomer) {
      setForm({
        firstName: editingCustomer.firstName || "",
        lastName: editingCustomer.lastName || "",
        email: editingCustomer.email || "",
        contact: editingCustomer.contact || "",
      });
    } else {
      setForm({ firstName: "", lastName: "", email: "", contact: "" });
    }
  }, [editingCustomer, isOpen]);

  if (!isOpen) return null;

  function updateField(e) {
    const { name, value } = e.target;
    let nextValue = value;
    if (name === "firstName" || name === "lastName") {
      nextValue = nextValue.replace(/[^A-Za-z\s'-]/g, "");
    }
    if (name === "contact") {
      nextValue = nextValue.replace(/\D/g, "").slice(0, 10);
    }
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    // Clear field error as user edits
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  function validate(current) {
    const nextErrors = {};
    if (!current.firstName) nextErrors.firstName = "First name is required";
    if (!current.lastName) nextErrors.lastName = "Last name is required";
    if (!current.email) {
      nextErrors.email = "Email is required";
    } else {
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email);
      if (!emailOk) nextErrors.email = "Enter a valid email";
    }
    if (!current.contact) {
      nextErrors.contact = "Contact is required";
    } else if (!/^[0-9]{10}$/.test(current.contact)) {
      nextErrors.contact = "Enter exactly 10 digits";
    }
    return nextErrors;
  }

  function submit(e) {
    e.preventDefault();
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    if (editingCustomer) {
      dispatch(
        updateCustomer({
          id: editingCustomer.id,
          updates: {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            contact: form.contact,
          },
        })
      );
    } else {
      dispatch(
        addCustomer({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          contact: form.contact,
        })
      );
    }
    onClose();
    setForm({ firstName: "", lastName: "", email: "", contact: "" });
    setErrors({});
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="w-full max-w-md bg-white text-black rounded-lg p-4 shadow-xl">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">{editingCustomer ? "Edit Customer" : "Add Customer"}</h2>
          <button className="px-2 py-1" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form onSubmit={submit} className="grid gap-3">
          <div className="grid gap-1">
            <label className="text-sm">First name</label>
            <input className="border px-2 py-1 rounded" name="firstName" value={form.firstName} onChange={updateField} inputMode="text" pattern="[A-Za-z\s'-]*" title="Only letters, spaces, apostrophes, and hyphens are allowed" />
            {errors.firstName && <p className="text-red-600 text-xs mt-1">{errors.firstName}</p>}
          </div>
          <div className="grid gap-1">
            <label className="text-sm">Last name</label>
            <input className="border px-2 py-1 rounded" name="lastName" value={form.lastName} onChange={updateField} inputMode="text" pattern="[A-Za-z\s'-]*" title="Only letters, spaces, apostrophes, and hyphens are allowed" />
            {errors.lastName && <p className="text-red-600 text-xs mt-1">{errors.lastName}</p>}
          </div>
      
          <div className="grid gap-1">
            <label className="text-sm">Email</label>
            <input className="border px-2 py-1 rounded" name="email" type="email" value={form.email} onChange={updateField} />
            {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
          </div>
          <div className="grid gap-1">
            <label className="text-sm">Contact</label>
            <input className="border px-2 py-1 rounded" name="contact" value={form.contact} onChange={updateField} inputMode="numeric" pattern="[0-9]{10}" maxLength={10} title="Enter exactly 10 digits" />
            {errors.contact && <p className="text-red-600 text-xs mt-1">{errors.contact}</p>}
          </div>
          <button type="submit" className="mt-2 bg-black text-white rounded py-2">Submit</button>
        </form>
      </div>
    </div>
  );
}


