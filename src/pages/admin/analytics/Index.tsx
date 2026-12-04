"use client";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Bell,
  Box,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Eye,
  MessageSquare,
  ShoppingBag,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";

import { apiGet } from "@/api/clients";

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

type AnalyticsResponse = {
  success: boolean;
  message: string;
  products: {
    total: number;
    published: number;
    draft: number;
    featured: number;
    hero: number;
    totalViews: number;
    topProducts: {
      id: string;
      name: string;
      views: number;
    }[];
  };
  carts: {
    total: number;
    active: number;
    submitted: number;
    totalValue: number;
    byStatus: Record<string, number>;
    recent: {
      id: string;
      orderNumber: string;
      status: string;
      createdAt: string;
    }[];
  };
  quotes: {
    total: number;
    totalValue: number;
    byStatus: Record<string, number>;
    recent: {
      id: string;
      referenceNumber: string;
      status: string;
      createdAt: string;
    }[];
  };
  users: {
    total: number;
    new: number;
  };
  contacts: {
    total: number;
    unread: number;
    recent: {
      id: string;
      name: string;
      createdAt: string;
    }[];
  };
  academy: {
    total: number;
    byStatus: Record<string, number>;
    byExperienceLevel: Record<string, number>;
  };
};

/* -------------------------------------------------------------------------- */
/*  DUMMY DATA — used only where the API has nothing to show                   */
/*  Delete each block once the real data exists.                               */
/* -------------------------------------------------------------------------- */

// DUMMY: revenue trend (₦ millions) — API has no time-series yet
const DUMMY_REVENUE = {
  Monthly: [
    { label: "Jan", value: 1.2 },
    { label: "Feb", value: 1.9 },
    { label: "Mar", value: 1.6 },
    { label: "Apr", value: 2.8 },
    { label: "May", value: 3.4 },
    { label: "Jun", value: 4.1 },
  ],
  Weekly: [
    { label: "Mon", value: 0.4 },
    { label: "Tue", value: 0.9 },
    { label: "Wed", value: 0.6 },
    { label: "Thu", value: 1.3 },
    { label: "Fri", value: 1.1 },
    { label: "Sat", value: 1.8 },
    { label: "Sun", value: 0.7 },
  ],
};

// DUMMY: fallback when there are no recent carts
const DUMMY_RECENT_ORDERS = [
  {
    id: "d1",
    orderNumber: "ORD-1042",
    status: "submitted",
    createdAt: "2026-11-27T10:00:00Z",
  },
  {
    id: "d2",
    orderNumber: "ORD-1041",
    status: "processing",
    createdAt: "2026-11-25T14:30:00Z",
  },
  {
    id: "d3",
    orderNumber: "ORD-1040",
    status: "completed",
    createdAt: "2026-11-22T09:15:00Z",
  },
];

// DUMMY: fallback when there are no tracked product views
const DUMMY_TOP_PRODUCTS = [
  { name: "Ankara Wrap Dress", views: 420 },
  { name: "Linen Agbada Set", views: 388 },
  { name: "Silk Bubu Gown", views: 301 },
  { name: "Adire Two-Piece", views: 254 },
  { name: "Corset Midi Skirt", views: 198 },
  { name: "Aso-Oke Cape", views: 143 },
];

// DUMMY: order value shown when the API returns 0
const DUMMY_ORDER_VALUE = 8_420_000;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-NG").format(value);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

const formatStatus = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1).replaceAll("_", " ");

const statusTone = (status: string) => {
  switch (status) {
    case "completed":
    case "confirmed":
      return "border-[#6f7c62]/30 bg-[#6f7c62]/10 text-[#566348]";
    case "processing":
    case "reviewing":
      return "border-[#c89f72]/40 bg-[#c89f72]/15 text-[#8a6a43]";
    case "cancelled":
      return "border-[#a65d45]/30 bg-[#a65d45]/10 text-[#9b513d]";
    default:
      return "border-[#d5c8b7] bg-white/50 text-[#6f645a]";
  }
};

const todayLabel = new Intl.DateTimeFormat("en-NG", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

const panel = "border border-[#dcd1c2] bg-white/30";

/* -------------------------------------------------------------------------- */
/*  Small components                                                           */
/* -------------------------------------------------------------------------- */

const CustomTooltip = ({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  format?: (value: number) => string;
}) => {
  if (!active || !payload?.length) return null;

  const value = payload[0].value as number;

  return (
    <div className="border border-[#d8cdbd] bg-[#fffaf3] px-4 py-3 shadow-[0_18px_55px_rgba(44,40,37,.14)]">
      <p className="text-xs font-medium text-[#2c2825]">
        {label ?? payload[0].name}
      </p>
      <p className="mt-1 text-xs text-[#796f65]">
        {format ? format(value) : formatNumber(value)}
      </p>
    </div>
  );
};

function SectionHeader({
  title,
  note,
  action,
}: {
  title: string;
  note?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-[22px] font-light leading-none tracking-[-0.01em] text-[#2c2825]">
          {title}
        </h2>
        {note && <p className="mt-2 text-[10px] text-[#887a6d]">{note}</p>}
      </div>
      {action}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function AnalyticsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [period, setPeriod] = useState<"Weekly" | "Monthly">("Monthly");

  const query = useMemo(() => {
    const params = new URLSearchParams();

    if (from) params.set("from", from);
    if (to) params.set("to", to);

    const queryString = params.toString();

    return queryString
      ? `/api/admin/analytics?${queryString}`
      : "/api/admin/analytics";
  }, [from, to]);

  const { data, isLoading, isError } = useQuery<AnalyticsResponse>({
    queryKey: ["admin-analytics", from, to],
    queryFn: () => apiGet(query),
  });

  const analytics = data;

  const productChartData = analytics?.products.topProducts?.length
    ? analytics.products.topProducts.slice(0, 6).map((product) => ({
        name:
          product.name.length > 18
            ? `${product.name.slice(0, 18)}...`
            : product.name,
        views: product.views,
      }))
    : DUMMY_TOP_PRODUCTS;

  /* ------------------------------ Loading -------------------------------- */
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 animate-pulse bg-[#e9dfd0]" />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[142px] animate-pulse bg-[#eee4d7]"
            />
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
          <div className="h-[380px] animate-pulse bg-[#eee4d7]" />
          <div className="h-[380px] animate-pulse bg-[#eee4d7]" />
        </div>
      </div>
    );
  }

  /* ------------------------------- Error --------------------------------- */
  if (isError || !analytics) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#dcd1c2] bg-white/40">
            <Activity className="h-5 w-5 text-[#9c7c59]" />
          </div>

          <h2 className="mt-4 font-serif text-xl font-light text-[#2c2825]">
            Unable to load analytics
          </h2>

          <p className="mt-1 text-xs text-[#887a6d]">
            Please try again in a moment.
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------ Derived -------------------------------- */
  const stats = [
    {
      label: "Submitted orders",
      value: formatNumber(analytics.carts.submitted),
      delta: `${formatNumber(analytics.carts.total)} total carts`,
      icon: ShoppingBag,
    },
    {
      label: "Customers",
      value: formatNumber(analytics.users.total),
      delta: `+${analytics.users.new} new`,
      icon: Users,
    },
    {
      label: "Product views",
      value: formatNumber(analytics.products.totalViews),
      delta: "Tracked catalogue views",
      icon: Eye,
    },
    {
      label: "Order value",
      value: formatCurrency(analytics.carts.totalValue || DUMMY_ORDER_VALUE),
      delta: "Submitted cart value",
      icon: Wallet,
    },
  ];

  const quickLinks = [
    {
      label: "Products",
      value: `${analytics.products.published} published · ${analytics.products.draft} draft`,
      path: "/products",
    },
    {
      label: "Carts",
      value: `${analytics.carts.active} active · ${analytics.carts.submitted} submitted`,
      path: "/cart",
    },
    {
      label: "Enquiries",
      value: `${analytics.contacts.unread} unread · ${analytics.contacts.total} total`,
      path: "/user",
    },
    {
      label: "Featured",
      value: `${analytics.products.featured} featured · ${analytics.products.hero} hero`,
      path: "/products",
    },
  ];

  const recentOrders = (
    analytics.carts.recent?.length
      ? analytics.carts.recent
      : DUMMY_RECENT_ORDERS
  ).slice(0, 3);

  const lifecycle = [
    { label: "Total products", value: analytics.products.total, icon: Box },
    {
      label: "Published",
      value: analytics.products.published,
      icon: CheckCircle2,
    },
    { label: "Draft", value: analytics.products.draft, icon: Clock3 },
    { label: "Featured", value: analytics.products.featured, icon: Sparkles },
    { label: "Hero products", value: analytics.products.hero, icon: Activity },
  ];

  return (
    <div className="space-y-8  py-20">
      {/* Header + date filters */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#9c7c59]">
            Hello, Soibi
          </p>

          <p className="max-w-xl text-xs text-[#887b6e]">
            A clear view of your catalogue, customer activity, quotes and
            submitted orders.
          </p>
          <p className="mt-1 text-[11px] text-[#887b6e]">{todayLabel}</p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.15em] text-[#887a6d]">
              From
            </label>

            <input
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className="h-10 border border-[#ddd4c5] bg-white/45 px-3 text-xs outline-none transition focus:border-[#9f8667]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.15em] text-[#887a6d]">
              To
            </label>

            <input
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className="h-10 border border-[#ddd4c5] bg-white/45 px-3 text-xs outline-none transition focus:border-[#9f8667]"
            />
          </div>

          {(from || to) && (
            <button
              type="button"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
              className="h-10 border border-[#ddd4c5] bg-white/35 px-4 text-xs font-medium text-[#6f645a] transition hover:bg-white hover:text-[#2c2825]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Primary stats */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          const dark = i === 3;

          return (
            <div
              key={stat.label}
              className={`${
                dark ? "bg-[#2c2825] text-white" : panel
              } min-h-[142px] p-5`}
            >
              <div className="flex items-start justify-between">
                <p
                  className={`text-[9px] font-semibold uppercase tracking-[0.15em] ${
                    dark ? "text-white/50" : "text-[#887a6d]"
                  }`}
                >
                  {stat.label}
                </p>
                <Icon
                  size={17}
                  className={dark ? "text-[#c9a476]" : "text-[#9c7c59]"}
                />
              </div>

              <p className="mt-5 font-serif text-[33px] font-light">
                {stat.value}
              </p>

              <p
                className={`mt-2 text-[9px] ${
                  dark ? "text-[#c9a476]" : "text-[#6f7c62]"
                }`}
              >
                {stat.delta}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickLinks.map(({ label, value, path }) => (
          <Link
            key={label}
            to={path}
            className="flex items-center justify-between border border-[#dcd1c2] bg-white/20 p-4 hover:bg-white/50"
          >
            <span>
              <span className="block text-[8px] uppercase tracking-wider text-[#887a6d]">
                {label}
              </span>
              <span className="mt-2 block text-xs">{value}</span>
            </span>
            <ChevronRight size={14} />
          </Link>
        ))}
      </div>

      {/* Revenue + recent orders */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
        <section className={`${panel} p-5 md:p-7`}>
          <SectionHeader
            title="Revenue & orders"
            note="Performance across submitted orders"
            action={
              <div className="flex border border-[#d5c8b7] p-0.5">
                {(["Weekly", "Monthly"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`px-3 py-1.5 text-[9px] ${
                      period === p
                        ? "bg-[#2c2825] text-white"
                        : "text-[#817468]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            }
          />

          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={DUMMY_REVENUE[period]}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="#9c7c59"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="100%"
                      stopColor="#9c7c59"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke="#e5dacd" />

                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9a8d80", fontSize: 10 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={40}
                  tickFormatter={(v) => `${v}m`}
                  tick={{ fill: "#9a8d80", fontSize: 10 }}
                />

                <Tooltip
                  content={
                    <CustomTooltip format={(v) => `₦${v.toFixed(1)}m`} />
                  }
                />

                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#7b6b52"
                  strokeWidth={2.5}
                  fill="url(#revFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="border border-[#dcd1c2] bg-[#eee4d7]/65 p-5 md:p-7">
          <SectionHeader
            title="Recent orders"
            note="Latest cart activity"
            action={
              <Link
                to="/cart"
                className="text-[9px] font-semibold uppercase tracking-wider underline underline-offset-4"
              >
                View all
              </Link>
            }
          />

          <div className="space-y-2">
            {recentOrders.map((order) => {
              const date = new Date(order.createdAt);

              return (
                <div
                  key={order.id}
                  className="flex w-full items-center gap-4 border border-[#d7cbbb] bg-[#f9f3ea] p-3.5"
                >
                  <div className="w-10 border-r border-[#d8cdbf] text-center">
                    <span className="block font-serif text-xl">
                      {date.getDate()}
                    </span>
                    <span className="block text-[8px] uppercase tracking-wider text-[#8d7d6d]">
                      {date.toLocaleString("en-NG", { month: "short" })}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium">
                      {order.orderNumber}
                    </p>
                    <span
                      className={`mt-1.5 inline-block border px-2 py-0.5 text-[8px] uppercase tracking-wider ${statusTone(
                        order.status,
                      )}`}
                    >
                      {formatStatus(order.status)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 border-t border-[#d6c9b9] pt-4">
            <p className="text-[9px] leading-4 text-[#776a5f]">
              <strong className="font-semibold">Studio note:</strong> Quotes
              and new carts appear here as customers submit them.
            </p>
          </div>
        </section>
      </div>

      {/* Product performance + lifecycle */}
      <section className="grid gap-5 lg:grid-cols-[1.55fr_.85fr]">
        <div className={`${panel} p-5 md:p-7`}>
          <SectionHeader
            title="Most viewed products"
            note="Catalogue performance"
          />

          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={productChartData}
                layout="vertical"
                margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid horizontal={false} stroke="#e5dacd" />

                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9a8d80", fontSize: 10 }}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#6f645a", fontSize: 11 }}
                />

                <Tooltip
                  cursor={{ fill: "rgba(156,124,89,.08)" }}
                  content={<CustomTooltip />}
                />

                <Bar dataKey="views" fill="#7b6b52" barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-[#dcd1c2] bg-[#eee4d7]/65 p-5 md:p-7">
          <SectionHeader
            title="Product lifecycle"
            note="Where your catalogue stands"
          />

          <div className="space-y-2">
            {lifecycle.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center justify-between border border-[#d7cbbb] bg-[#f9f3ea] p-3.5"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-[#9c7c59]" />
                  <span className="text-[11px] text-[#6f645a]">{label}</span>
                </div>

                <span className="font-serif text-xl font-light text-[#2c2825]">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contacts */}
      <section className="grid gap-5 lg:grid-cols-[.85fr_1.55fr]">
        <div className="min-h-[142px] bg-[#2c2825] p-5 text-white md:p-7">
          <div className="flex items-start justify-between">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-white/50">
              Unread enquiries
            </p>
            <Bell size={17} className="text-[#c9a476]" />
          </div>

          <p className="mt-5 font-serif text-[44px] font-light leading-none">
            {analytics.contacts.unread}
          </p>

          <p className="mt-3 text-[9px] text-[#c9a476]">
            {analytics.contacts.total} total contact submissions
          </p>
        </div>

        <div className={`${panel} overflow-hidden`}>
          <div className="flex items-center gap-2 border-b border-[#dcd1c2] px-6 py-4">
            <MessageSquare className="h-4 w-4 text-[#9c7c59]" />

            <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#887a6d]">
              Recent enquiries
            </span>
          </div>

          <div className="divide-y divide-[#e5dacd]">
            {analytics.contacts.recent.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between px-6 py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center border border-[#d7cbbb] bg-[#f9f3ea] font-serif text-sm text-[#6f645a]">
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <span className="text-xs font-medium text-[#2c2825]">
                    {contact.name}
                  </span>
                </div>

                <span className="text-[10px] text-[#9a8d80]">
                  {formatDate(contact.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}