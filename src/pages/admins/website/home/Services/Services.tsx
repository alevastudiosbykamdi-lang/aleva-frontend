import { useCallback, useMemo, useState } from "react";
import { useStudioServices, type StudioService } from "@/api/requests/services";
import { DataTable } from "@/components/shared/table/DataTable";
import ServiceDrawer from "./ServicesDrawer";
import { getServiceColumns } from "@/data/table-colums/services-column";

type Filter = "all" | "active" | "inactive";

const PAGE_SIZE = 8;

const ServicesPage = () => {
  const { data: services = [], isLoading, isError } = useStudioServices();

  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<StudioService | null>(
    null
  );

  const handleOpenCreate = () => {
    setSelectedService(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = useCallback((item: StudioService) => {
    setSelectedService(item);
    setIsDrawerOpen(true);
  }, []);

  const handleSaved = () => {
    setIsDrawerOpen(false);
    setSelectedService(null);
  };

  const columns = useMemo(() => getServiceColumns(handleEdit), [handleEdit]);

  const activeCount = services.filter((item) => item.isActive).length;

  const filtered = useMemo(
    () =>
      services.filter((item) =>
        filter === "all"
          ? true
          : filter === "active"
            ? item.isActive
            : !item.isActive
      ),
    [services, filter]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const stats = [
    { label: "Total services", value: services.length, dark: false },
    { label: "Inactive", value: services.length - activeCount, dark: false },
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
            Unable to load Services
          </h2>

          <p className="mt-1 text-xs text-[#9b513d]/80">
            Something went wrong while loading Services.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <div className="">
        {/* Header */}
        <div className="flex items-start justify-between gap-6">
          <div>

            <p className="my-4 max-w-xl text-xs leading-5 text-[#887b6e]">
              The sessions and packages shown on your website.
            </p>
          </div>

          <button className="brown-button" onClick={handleOpenCreate}>
            Add Service
          </button>
        </div>

        {services.length === 0 ? (
          <div className="brown-card px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#d5c8b7] bg-white/60 font-serif text-2xl text-[#9c7c59]">
              +
            </div>

            <h2 className="mt-5 font-serif text-[22px] font-light text-[#2c2825]">
              No services yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#887a6d]">
              Add your first service to show it on the website.
            </p>

            <button onClick={handleOpenCreate} className="mt-6 brown-button">
              Add Service
            </button>
          </div>
        ) : (
          <>
            {/* Stats */}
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

            {/* Filter + table */}
            <section>
              <div className="my-4 flex items-center justify-between gap-4">
                <p className="text-[10px] text-[#887a6d]">
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "service" : "services"}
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

        {/* Drawer */}
        <ServiceDrawer
          open={isDrawerOpen}
          onOpenChange={(open) => {
            setIsDrawerOpen(open);

            if (!open) {
              setSelectedService(null);
            }
          }}
          service={selectedService}
          onSaved={handleSaved}
        />
      </div>
    </div>
  );
};

export default ServicesPage;