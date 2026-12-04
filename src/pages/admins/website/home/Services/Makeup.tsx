
import { useCallback, useMemo, useState } from "react";
import { useMakeup, type Makeup } from "@/api/requests/makeup";
import { DataTable } from "@/components/shared/table/DataTable";
import { getMakeupColumns } from "@/data/table-colums/makeup-column";
import MakeupDrawer from "../../drawer/MakeupDrawer";

type Filter = "all" | "active" | "inactive";

const PAGE_SIZE = 8;

const MakeupPage = () => {
  const { data: makeup = [], isLoading, isError } = useMakeup();

  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedMakeup, setSelectedMakeup] = useState<Makeup | null>(null);

  const handleOpenCreate = () => {
    setSelectedMakeup(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = useCallback((item: Makeup) => {
    setSelectedMakeup(item);
    setIsDrawerOpen(true);
  }, []);

  const handleSaved = () => {
    setIsDrawerOpen(false);
    setSelectedMakeup(null);
  };

  const columns = useMemo(
    () => getMakeupColumns(),
    [handleEdit]
  );

  const activeCount = makeup.filter((item) => item.isActive).length;

  const filtered = useMemo(
    () =>
      makeup.filter((item) =>
        filter === "all"
          ? true
          : filter === "active"
            ? item.isActive
            : !item.isActive
      ),
    [makeup, filter]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);

  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const stats = [
    { label: "Total makeup services", value: makeup.length, dark: false },
    { label: "Inactive", value: makeup.length - activeCount, dark: false },
    { label: "Active on website", value: activeCount, dark: true },
  ];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="space-y-6">
          <div className="h-8 w-48 animate-pulse bg-[#e9dfd0]" />
          <div className="h-4 w-72 animate-pulse bg-[#e9dfd0]" />
          <div className="h-80 animate-pulse bg-[#eee4d7]" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="border border-[#a65d45]/30 bg-[#a65d45]/10 p-6">
          <h2 className="font-serif text-xl font-light text-[#9b513d]">
            Unable to load Makeup
          </h2>

          <p className="mt-1 text-xs text-[#9b513d]/80">
            Something went wrong while loading makeup services.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <div>
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="my-4 max-w-xl text-xs leading-5 text-[#887b6e]">
              Manage makeup services, pricing and portfolio images displayed
              on your website.
            </p>
          </div>

          <button className="brown-button" onClick={handleOpenCreate}>
            Add Makeup
          </button>
        </div>

        {makeup.length === 0 ? (
          <div className="brown-card px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#d5c8b7] bg-white/60 font-serif text-2xl text-[#9c7c59]">
              +
            </div>

            <h2 className="mt-5 font-serif text-[22px] font-light text-[#2c2825]">
              No makeup services yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#887a6d]">
              Add your first makeup service and upload images of your work.
            </p>

            <button onClick={handleOpenCreate} className="mt-6 brown-button">
              Add Makeup
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className={`${
                    stat.dark
                      ? "bg-[#2c2825] text-white"
                      : "border border-[#dcd1c2] bg-white/30"
                  } min-h-[110px] p-5`}
                >
                  <p
                    className={`text-[9px] font-semibold uppercase tracking-[0.15em] ${
                      stat.dark ? "text-white/50" : "text-[#887a6d]"
                    }`}
                  >
                    {stat.label}
                  </p>

                  <p className="mt-4 font-serif text-[33px] font-light leading-none">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <section>
              <div className="my-4 flex items-center justify-between gap-4">
                <p className="text-[10px] text-[#887a6d]">
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "makeup service" : "makeup services"}
                </p>

                <div className="flex border border-[#d5c8b7] p-0.5">
                  {(["all", "active", "inactive"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => {
                        setFilter(f);
                        setPage(1);
                      }}
                      className={`px-3 py-1.5 text-[9px] uppercase tracking-wider ${
                        filter === f
                          ? "bg-[#2c2825] text-white"
                          : "text-[#817468]"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <DataTable
                columns={columns as any}
                data={rows}
                onRowClick={handleEdit}
                page={currentPage}
                pageCount={pageCount}
                onPageChange={setPage}
              />
            </section>
          </>
        )}

        <MakeupDrawer
          open={isDrawerOpen}
          onOpenChange={(open) => {
            setIsDrawerOpen(open);

            if (!open) {
              setSelectedMakeup(null);
            }
          }}
          makeup={selectedMakeup}
          onSaved={handleSaved}
        />
      </div>
    </div>
  );
};

export default MakeupPage;
