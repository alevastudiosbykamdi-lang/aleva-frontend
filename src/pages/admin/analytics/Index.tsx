
"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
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

import {
  formatNumber,
  todayLabel,
  panel,
  statusTone,
  formatStatus,
  formatDate,
  formatCurrency,
} from "@/utils/admin/helpers";
import SectionHeader from "@/pages/admins/analytics/Header";
import CustomTooltip from "@/pages/admins/analytics/Tooltip";

// DUMMY: studio revenue trend (₦ millions)
const DUMMY_REVENUE = {
  Monthly: [
    { label: "Jan", value: 0.8 },
    { label: "Feb", value: 1.1 },
    { label: "Mar", value: 1.4 },
    { label: "Apr", value: 1.8 },
    { label: "May", value: 2.2 },
    { label: "Jun", value: 2.7 },
  ],
  Weekly: [
    { label: "Mon", value: 0.12 },
    { label: "Tue", value: 0.18 },
    { label: "Wed", value: 0.15 },
    { label: "Thu", value: 0.25 },
    { label: "Fri", value: 0.32 },
    { label: "Sat", value: 0.48 },
    { label: "Sun", value: 0.2 },
  ],
};

// DUMMY: recent studio bookings
const DUMMY_RECENT_ORDERS = [
  {
    id: "b1",
    orderNumber: "ALV-BKG-1042",
    status: "confirmed",
    createdAt: "2026-12-04T10:00:00Z",
  },
  {
    id: "b2",
    orderNumber: "ALV-BKG-1041",
    status: "pending",
    createdAt: "2026-12-03T14:30:00Z",
  },
  {
    id: "b3",
    orderNumber: "ALV-BKG-1040",
    status: "completed",
    createdAt: "2026-12-02T09:15:00Z",
  },
];

// DUMMY: most booked photography services
const DUMMY_TOP_PRODUCTS = [
  { name: "Portrait Photography", views: 42 },
  { name: "Wedding Photography", views: 36 },
  { name: "Birthday Photography", views: 29 },
  { name: "Family Photography", views: 24 },
  { name: "Graduation Photography", views: 18 },
  { name: "Maternity Photography", views: 14 },
];

// DUMMY: studio booking revenue
const DUMMY_ORDER_VALUE = 4_820_000;

// DUMMY: Aleva photography analytics overview
const DUMMY_ANALYTICS = {
  carts: {
    submitted: 28,
    total: 46,
    active: 12,
    totalValue: 0,
    recent: [],
  },
  users: {
    total: 186,
    new: 24,
  },
  products: {
    total: 12,
    published: 9,
    draft: 3,
    featured: 5,
    hero: 2,
    totalViews: 1630,
    topProducts: [],
  },
  contacts: {
    unread: 5,
    total: 32,
    recent: [
      {
        id: "contact-1",
        name: "Amara Okafor",
        createdAt: "2026-12-04T11:00:00Z",
      },
      {
        id: "contact-2",
        name: "Chika Williams",
        createdAt: "2026-12-03T15:30:00Z",
      },
      {
        id: "contact-3",
        name: "Daniel Eze",
        createdAt: "2026-12-02T09:45:00Z",
      },
    ],
  },
};

export default function AnalyticsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [period, setPeriod] = useState<"Weekly" | "Monthly">("Monthly");

  const analytics = DUMMY_ANALYTICS;

  const productChartData = DUMMY_TOP_PRODUCTS.slice(0, 6).map(
    (product) => ({
      name:
        product.name.length > 18
          ? `${product.name.slice(0, 18)}...`
          : product.name,
      views: product.views,
    }),
  );

  const stats = [
    {
      label: "Studio bookings",
      value: formatNumber(analytics.carts.submitted),
      delta: `${formatNumber(analytics.carts.total)} total bookings`,
      icon: ShoppingBag,
    },
    {
      label: "Clients",
      value: formatNumber(analytics.users.total),
      delta: `+${analytics.users.new} new`,
      icon: Users,
    },
    {
      label: "Service views",
      value: formatNumber(analytics.products.totalViews),
      delta: "Tracked photography service views",
      icon: Eye,
    },
    {
      label: "Booking revenue",
      value: formatCurrency(
        analytics.carts.totalValue || DUMMY_ORDER_VALUE,
      ),
      delta: "Submitted booking value",
      icon: Wallet,
    },
  ];

  const quickLinks = [
    {
      label: "Photography services",
      value: `${analytics.products.published} published · ${analytics.products.draft} drafts`,
      path: "/products",
    },
    {
      label: "Studio bookings",
      value: `${analytics.carts.active} active · ${analytics.carts.submitted} submitted`,
      path: "/cart",
    },
    {
      label: "Client enquiries",
      value: `${analytics.contacts.unread} unread · ${analytics.contacts.total} total`,
      path: "/user",
    },
    {
      label: "Featured services",
      value: `${analytics.products.featured} featured · ${analytics.products.hero} homepage`,
      path: "/products",
    },
  ];

  const recentOrders = (
    analytics.carts.recent.length
      ? analytics.carts.recent
      : DUMMY_RECENT_ORDERS
  ).slice(0, 3);

  const lifecycle = [
    {
      label: "Total services",
      value: analytics.products.total,
      icon: Box,
    },
    {
      label: "Published",
      value: analytics.products.published,
      icon: CheckCircle2,
    },
    {
      label: "Draft",
      value: analytics.products.draft,
      icon: Clock3,
    },
    {
      label: "Featured",
      value: analytics.products.featured,
      icon: Sparkles,
    },
    {
      label: "Homepage highlights",
      value: analytics.products.hero,
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-8 py-20">
      {/* Header + date filters */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="mb-2 text-2xl font-semibold uppercase tracking-[0.25em] text-[#9c7c59]">
            Hello, Aleva
          </p>

          <p className="max-w-xl text-xs text-[#887b6e]">
            A clear view of your photography services, clients, studio
            enquiries and bookings.
          </p>

          <p className="mt-1 text-[11px] text-[#887b6e]">
            {todayLabel}
          </p>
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

      {/* Revenue + recent bookings */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_.85fr]">
        <section className={`${panel} p-5 md:p-7`}>
          <SectionHeader
            title="Revenue & bookings"
            note="Performance across studio bookings"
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
            title="Recent bookings"
            note="Latest studio booking activity"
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
              <strong className="font-semibold">Studio note:</strong>{" "}
              Photography bookings and client reservations appear here as
              bookings are submitted.
            </p>
          </div>
        </section>
      </div>

      {/* Photography service performance + lifecycle */}
      <section className="grid gap-5 lg:grid-cols-[1.55fr_.85fr]">
        <div className={`${panel} p-5 md:p-7`}>
          <SectionHeader
            title="Most booked services"
            note="Photography service performance"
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
            title="Services overview"
            note="Where your photography services stand"
          />

          <div className="space-y-2">
            {lifecycle.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center justify-between border border-[#d7cbbb] bg-[#f9f3ea] p-3.5"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-[#9c7c59]" />

                  <span className="text-[11px] text-[#6f645a]">
                    {label}
                  </span>
                </div>

                <span className="font-serif text-xl font-light text-[#2c2825]">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enquiries */}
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
            {analytics.contacts.total} total studio and client enquiries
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
