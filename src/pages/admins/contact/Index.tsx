
import { useEffect, useState } from "react";
import type { ContactForm } from "@/types";
import { getAdminContacts, markContactAsRead } from "@/api/requests/contact";


export default function EnquiriesPage() {
  const [items, setItems] = useState<ContactForm[]>([]);
  const [selected, setSelected] = useState<ContactForm | null>(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchContacts() {
      try {
        setLoading(true);
        const contacts = await getAdminContacts();
        setItems(contacts);

        if (contacts.length > 0) {
          setSelected(contacts[0]);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load enquiries.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchContacts();
  }, []);

  const filtered = items.filter((item) => {
    const matchesFilter =
      filter === "All" ||
      (filter === "Unread" && !item.isRead) ||
      (filter === "Read" && item.isRead);

    const matchesSearch =
      `${item.name} ${item.email} ${item.message}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const unreadCount = items.filter((item) => !item.isRead).length;

  async function handleSelect(item: ContactForm) {
    setSelected(item);

    if (item.isRead) {
      return;
    }

    try {
      setDetailsLoading(true);

      await markContactAsRead(item.id);

      setItems((prev) =>
        prev.map((contact) =>
          contact.id === item.id
            ? { ...contact, isRead: true }
            : contact,
        ),
      );

      setSelected((prev) =>
        prev?.id === item.id
          ? { ...prev, isRead: true }
          : prev,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to mark enquiry as read.",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  async function refreshContacts() {
    try {
      setLoading(true);
      setError("");

      const contacts = await getAdminContacts();
      setItems(contacts);

      setSelected((prev) =>
        prev
          ? contacts.find((item) => item.id === prev.id) ?? contacts[0] ?? null
          : contacts[0] ?? null,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to refresh enquiries.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-[#2c2825]">
            Enquiries
          </h1>
          <p className="mt-1 text-[10px] text-[#817468]">
            Manage and respond to contact messages.
          </p>
        </div>

        <button
          onClick={refreshContacts}
          disabled={loading}
          className="border border-[#d3c6b6] px-4 py-2 text-[9px] uppercase tracking-wider text-[#625a52] hover:bg-white/50 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-1">
          {["All", "Unread", "Read"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`border px-4 py-2 text-[9px] uppercase tracking-wider ${
                filter === f
                  ? "border-[#2c2825] bg-[#2c2825] text-white"
                  : "border-[#d3c6b6] text-[#817468]"
              }`}
            >
              {f}
              {f === "Unread" && unreadCount > 0 && (
                <span className="ml-1">({unreadCount})</span>
              )}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search enquiries..."
          className="w-full max-w-xs border border-[#d3c6b6] bg-white/40 px-4 py-2 text-[10px] outline-none focus:border-[#9c7c59]"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-center justify-between border border-[#d9b9ae] bg-[#f8ebe6] p-4 text-[10px] text-[#a65d45]">
          <p>{error}</p>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      {/* Enquiries */}
      <div className="grid min-h-[580px] overflow-hidden border border-[#d8cdbf] lg:grid-cols-[340px_1fr]">

        {/* Enquiry list */}
        <div className="border-b border-[#d8cdbf] bg-white/25 lg:border-b-0 lg:border-r">
          {loading ? (
            <div className="p-10 text-center text-[10px] text-[#817468]">
              Loading enquiries...
            </div>
          ) : filtered.length ? (
            filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className={`relative block w-full border-b border-[#ded4c6] p-5 text-left transition-colors ${
                  selected?.id === item.id
                    ? "bg-[#eadfce]"
                    : "hover:bg-white/55"
                }`}
              >
                {!item.isRead && (
                  <span className="absolute right-4 top-5 h-1.5 w-1.5 rounded-full bg-[#a65d45]" />
                )}

                <div className="flex items-center justify-between pr-4">
                  <p
                    className={`text-[11px] ${
                      !item.isRead
                        ? "font-semibold text-[#2c2825]"
                        : "font-medium text-[#817468]"
                    }`}
                  >
                    {item.name}
                  </p>

                  <span className="text-[8px] text-[#97897c]">
                    {item.isRead ? "Read" : "Unread"}
                  </span>
                </div>

                <p className="mt-2 truncate text-[10px] font-medium text-[#2c2825]">
                  {item.email}
                </p>

                <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-[#817468]">
                  {item.message}
                </p>
              </button>
            ))
          ) : (
            <div className="p-10 text-center text-[10px] text-[#817468]">
              No enquiries in this view.
            </div>
          )}
        </div>

        {/* Enquiry details */}
        {selected ? (
          <div className="bg-[#faf4eb] p-6 md:p-9">
            {detailsLoading ? (
              <p className="py-10 text-center text-[10px] text-[#817468]">
                Updating enquiry...
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ded4c6] pb-6">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-[#9b7c59]">
                      Inquiry from
                    </p>

                    <h2 className="mt-2 font-serif text-3xl text-[#2c2825]">
                      {selected.name}
                    </h2>

                    <a
                      href={`mailto:${selected.email}`}
                      className="mt-1 block text-[10px] text-[#817468] underline underline-offset-2"
                    >
                      {selected.email}
                    </a>
                  </div>

                  <span
                    className={`border px-3 py-1 text-[8px] uppercase tracking-wider ${
                      selected.isRead
                        ? "border-[#d3c6b6] text-[#817468]"
                        : "border-[#c99b85] bg-[#f5e6dc] text-[#a65d45]"
                    }`}
                  >
                    {selected.isRead ? "Read" : "Unread"}
                  </span>
                </div>

                <div className="py-8">
                  <p className="font-serif text-2xl text-[#2c2825]">
                    Contact enquiry
                  </p>

                  <p className="mt-5 max-w-2xl whitespace-pre-wrap text-[12px] leading-7 text-[#625a52]">
                    {selected.message}
                  </p>
                </div>

                <div className="border-t border-[#ded4c6] pt-6">
                  <p className="mb-3 text-[9px] uppercase tracking-wider text-[#8c7c6c]">
                    Respond to enquiry
                  </p>

                  <p className="mb-5 max-w-lg text-[11px] leading-6 text-[#817468]">
                    Respond directly to this message using your email.
                  </p>

                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent("Re: Your enquiry")}`}
                    className="inline-flex items-center justify-center bg-[#2c2825] px-6 py-3 text-[9px] uppercase tracking-wider text-white transition-opacity hover:opacity-80"
                  >
                    Reply via Email
                  </a>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center bg-[#faf4eb] p-10">
            <p className="text-[10px] text-[#817468]">
              {loading
                ? "Loading enquiries..."
                : "Select an enquiry to view its details."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
