import { useState } from "react";
import { useEffect } from "react";
import api from "../../utils/RoutingApi";

const Contacts = () => {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);

  const filteredContacts = contacts.filter((c) => {
    // text match in name / email / phone / company
    const text = search.toLowerCase();

    const matchesSearch =
      c.name?.toLowerCase().includes(text) ||
      c.email?.toLowerCase().includes(text) ||
      c.phone?.toLowerCase().includes(text) ||
      c.company?.toLowerCase().includes(text);

    const matchesStatus =
      statusFilter === "all" || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    status: "Lead",
  })

  const [formErrors, setFormErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    // Clear error for this field
    setFormErrors({ ...formErrors, [e.target.name]: "" });
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this contact?")) {
      return;
    }

    try {
      await api.delete(`/admin/contacts/${id}`);
      fetchContacts(); // refresh list
    } catch (err) {
      console.log("Delete Error:", err);
      alert("Failed to delete contact!");
    }
  };



  const fetchContacts = async () => {
    try {
      const res = await api.get('/admin/contacts');
      setContacts(res.data);
    } catch (err) {
      console.log("Error fetching contacts : ", err)
    }
  }

  useEffect(() => {
    fetchContacts();
  }, [])

  const validateForm = () => {
    const errors = {};

    if (!form.phone.trim()) {
      errors.phone = "Contact number is required";
    } else if (!/^[0-9]{10}$/.test(form.phone.replace(/\s/g, ''))) {
      errors.phone = "Phone number must be exactly 10 digits";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      alert("Please fix validation errors");
      return;
    }

    try {
      // Prepend +91 to phone number before sending to backend
      const dataToSubmit = {
        ...form,
        phone: `+91${form.phone.replace(/\s/g, '')}`
      };

      await api.post('/admin/contacts', dataToSubmit)
      fetchContacts();
      setShowModal(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        status: "Lead"
      })
      setFormErrors({});
      alert('Contact Registered Successfully!')

    } catch (err) {
      console.log("Error Adding Contact : ", err)
      alert("Failed to save contact!")
    }

  }


  return (
    <div className="p-8 w-full min-h-screen bg-gray-50">

      {/* PAGE TITLE */}
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Contacts</h1>

      {/* SEARCH + FILTER + ADD CONTACT */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        {/* SEARCH */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search contacts..."
          className="w-72 px-4 py-2 border rounded-lg shadow-sm bg-white focus:ring focus:ring-blue-200"
        />

        {/* FILTER + ADD */}
        <div className="flex items-center gap-3">

          <select
            className="px-4 py-2 border rounded-lg shadow-sm bg-white"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="Lead">Lead</option>
            <option value="Prospect">Prospect</option>
            <option value="Customer">Customer</option>
          </select>

          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
            onClick={() => setShowModal(true)}
          >
            + Add Contact
          </button>

        </div>
      </div>

      {/* CONTACTS TABLE */}
      <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">All Contacts</h2>

        <div className="overflow-auto rounded-lg">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b">
                <th className="p-3 text-left font-medium text-gray-600">Name</th>
                <th className="p-3 text-left font-medium text-gray-600">Email</th>
                <th className="p-3 text-left font-medium text-gray-600">Phone</th>
                <th className="p-3 text-left font-medium text-gray-600">Company</th>
                <th className="p-3 text-left font-medium text-gray-600">Status</th>
                <th className="p-3 text-center font-medium text-gray-600">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredContacts.length > 0 ? (
                filteredContacts.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition">
                    <td className="border-t p-3">{c.name}</td>
                    <td className="border-t p-3">{c.email}</td>
                    <td className="border-t p-3">{c.phone}</td>
                    <td className="border-t p-3">{c.company}</td>

                    <td className="border-t p-3">
                      <span
                        className={`px-3 py-1 text-xs rounded-full 
                      ${c.status === "Customer"
                            ? "bg-green-100 text-green-700"
                            : c.status === "Prospect"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="border-t p-3 text-center">
                      <button
                        className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                        onClick={() => handleDelete(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-5 text-center text-gray-400">
                    No contacts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD CONTACT MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">

          <div className="bg-white p-6 rounded-2xl w-full max-w-md shadow-xl border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Add New Contact
            </h2>

            {/* FORM */}
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                name="name"
                className="w-full px-4 py-2 border rounded-lg shadow-sm"
              />

              <input
                type="email"
                value={form.email}
                name="email"
                onChange={handleChange}
                placeholder="Email Address"
                className="w-full px-4 py-2 border rounded-lg shadow-sm"
              />

              <div>
                <input
                  type="text"
                  value={form.phone}
                  name="phone"
                  onChange={handleChange}
                  placeholder="Enter 10 digit phone number"
                  className="w-full px-4 py-2 border rounded-lg shadow-sm"
                />
                {formErrors.phone && <span className="text-red-500 text-xs mt-1 block">{formErrors.phone}</span>}
              </div>

              <input
                type="text"
                value={form.company}
                onChange={handleChange}
                name="company"
                placeholder="Company"
                className="w-full px-4 py-2 border rounded-lg shadow-sm"
              />

              <select
                className="w-full px-4 py-2 border rounded-lg shadow-sm"
                name="status"
                onChange={handleChange}
                value={form.status}
              >
                <option value="Lead">Lead</option>
                <option value="Prospect">Prospect</option>
                <option value="Customer">Customer</option>
              </select>
            </div>

            {/* MODAL BUTTONS */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                onClick={handleSave}
              >
                Save Contact
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );

};

export default Contacts;
