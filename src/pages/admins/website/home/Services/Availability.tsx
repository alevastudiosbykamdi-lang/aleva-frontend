
"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Ban,
  Check,
  Loader2,
  LockKeyhole,
  Unlock,
} from "lucide-react";

import { apiGet, apiPost, apiPatch } from "@/api/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BlockedDate {
  id: string;
  date: string;
  notes: string | null;
}

interface BlockDatePayload {
  date: string;
  notes?: string | null;
}

interface UpdateBlockedDatePayload {
  id: string;
  payload: {
    isBlocked?: boolean;
    notes?: string | null;
  };
}

const AVAILABILITY_KEY = ["admin-studio-availability"];

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

// API functions

const getBlockedDates = (from: string, to: string) =>
  apiGet<BlockedDate[]>(
    `/api/admin/studio/availability?from=${from}&to=${to}`,
  );

const blockDate = (payload: BlockDatePayload) =>
  apiPost("/api/admin/studio/availability/dates", payload);

const updateBlockedDate = ({ id, payload }: UpdateBlockedDatePayload) =>
  apiPatch(`/api/admin/studio/availability/dates/${id}`, payload);

// Query and mutation hooks

const useBlockedDates = (from: string, to: string) =>
  useQuery({
    queryKey: [...AVAILABILITY_KEY, from, to],
    queryFn: () => getBlockedDates(from, to),
  });

const useAvailabilityMutations = () => {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: AVAILABILITY_KEY });

  const createBlock = useMutation({
    mutationFn: blockDate,
    onSuccess: () => {
      invalidate();
      toast.success("Date blocked successfully");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const updateBlock = useMutation({
    mutationFn: updateBlockedDate,
    onSuccess: () => {
      invalidate();
      toast.success("Availability updated");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return { createBlock, updateBlock };
};

// Helpers

const pad = (value: number) => String(value).padStart(2, "0");

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const getMonthStart = (date: Date) =>
  formatDate(new Date(date.getFullYear(), date.getMonth(), 1));

const getMonthEnd = (date: Date) =>
  formatDate(new Date(date.getFullYear(), date.getMonth() + 1, 0));

const formatDisplayDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const getCalendarDays = (date: Date) => {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

  const startOffset = firstDay.getDay();
  const totalDays = Math.ceil((startOffset + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: totalDays }, (_, index) => {
    const day = index - startOffset + 1;

    if (day < 1 || day > lastDay.getDate()) return null;

    return new Date(date.getFullYear(), date.getMonth(), day);
  });
};

// Main page

const AvailabilityPage = () => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [dateNotes, setDateNotes] = useState("");

  const from = getMonthStart(currentMonth);
  const to = getMonthEnd(currentMonth);

  const {
    data: blockedDates = [],
    isLoading,
    isError,
  } = useBlockedDates(from, to);

  const { createBlock, updateBlock } = useAvailabilityMutations();

  const isSaving = createBlock.isPending || updateBlock.isPending;

  const selectedBlock = blockedDates.find(
    (item) => item.date === selectedDate,
  );

  const calendarDays = useMemo(
    () => getCalendarDays(currentMonth),
    [currentMonth],
  );

  const today = formatDate(new Date());

  const sortedBlockedDates = useMemo(
    () => [...blockedDates].sort((a, b) => a.date.localeCompare(b.date)),
    [blockedDates],
  );

  const changeMonth = (amount: number) => {
    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + amount,
        1,
      ),
    );
  };

  const selectDate = (date: Date) => {
    const value = formatDate(date);

    setSelectedDate(value);

    const record = blockedDates.find((item) => item.date === value);
    setDateNotes(record?.notes ?? "");
  };

  const goToToday = () => {
    const now = new Date();

    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(today);

    const record = blockedDates.find((item) => item.date === today);
    setDateNotes(record?.notes ?? "");
  };

  const handleBlockDate = () => {
    if (!selectedDate) return;

    createBlock.mutate(
      {
        date: selectedDate,
        notes: dateNotes.trim() || null,
      },
      {
        onSuccess: () => setDateNotes(""),
      },
    );
  };

  const handleUpdateNotes = () => {
    if (!selectedBlock) return;

    updateBlock.mutate({
      id: selectedBlock.id,
      payload: {
        notes: dateNotes.trim() || null,
      },
    });
  };

  const handleReopenDate = () => {
    if (!selectedBlock) return;

    updateBlock.mutate(
      {
        id: selectedBlock.id,
        payload: {
          isBlocked: false,
        },
      },
      {
        onSuccess: () => setDateNotes(""),
      },
    );
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#a08d79]">
            <CalendarDays size={14} />
            Studio management
          </div>

          <h1 className="font-serif text-2xl text-[#2c2825] sm:text-3xl">
            Availability
          </h1>

          <p className="mt-1 max-w-lg text-sm text-[#887b6e]">
            Manage dates when the studio will be unavailable for bookings.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#e7ded3] bg-white px-4 py-3">
          <Check size={16} className="text-[#718267]" />
          <span className="text-xs text-[#6d5e50]">
            All dates are available by default
          </span>
        </div>
      </div>

      {/* Overview */}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#e7ded3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#887b6e]">
              Blocked dates this month
            </span>

            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5eee7] text-[#a18a75]">
              <Ban size={16} />
            </span>
          </div>

          <p className="mt-3 font-serif text-2xl text-[#2c2825]">
            {isLoading ? "—" : blockedDates.length}
          </p>

          <p className="mt-1 text-[11px] text-[#998b7d]">
            Dates unavailable for booking
          </p>
        </div>

        <div className="rounded-xl border border-[#e7ded3] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#887b6e]">
              Available by default
            </span>

            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edf2e9] text-[#718267]">
              <CalendarDays size={16} />
            </span>
          </div>

          <p className="mt-3 font-serif text-2xl text-[#2c2825]">
            Every date
          </p>

          <p className="mt-1 text-[11px] text-[#998b7d]">
            Except dates blocked by the admin
          </p>
        </div>
      </div>

      {/* Calendar and selected date */}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Calendar */}

        <div className="rounded-xl border border-[#e7ded3] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#eee6dc] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="font-serif text-lg text-[#2c2825]">
                {currentMonth.toLocaleDateString("en-NG", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>

              <p className="mt-0.5 text-[11px] text-[#998b7d]">
                Select a date to block or reopen it
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={goToToday}
                className="border-[#e7ded3] text-xs text-[#6d5e50]"
              >
                Today
              </Button>

              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e7ded3] text-[#887b6e] hover:bg-[#f5f0ea]"
                aria-label="Previous month"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e7ded3] text-[#887b6e] hover:bg-[#f5f0ea]"
                aria-label="Next month"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="p-3 sm:p-5">
            <div className="mb-2 grid grid-cols-7">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-[10px] font-medium uppercase tracking-wider text-[#a99a89] sm:text-[11px]"
                  >
                    {day}
                  </div>
                ),
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 35 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-lg bg-[#f5f0ea] sm:h-24"
                  />
                ))}
              </div>
            ) : isError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-center text-sm text-red-600">
                Unable to load blocked dates. Please try again.
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, index) => {
                  if (!day) {
                    return (
                      <div
                        key={`empty-${index}`}
                        className="h-16 sm:h-24"
                      />
                    );
                  }

                  const dateString = formatDate(day);
                  const record = blockedDates.find(
                    (item) => item.date === dateString,
                  );

                  const isSelected = selectedDate === dateString;
                  const isToday = today === dateString;
                  const isBlocked = !!record;

                  return (
                    <button
                      key={dateString}
                      type="button"
                      onClick={() => selectDate(day)}
                      className={`relative flex h-16 flex-col items-center rounded-lg border p-1.5 transition sm:h-24 sm:items-start sm:p-2 ${
                        isSelected
                          ? "border-[#8f7963] bg-[#f5f0ea] ring-1 ring-[#8f7963]"
                          : isBlocked
                            ? "border-[#ead9ca] bg-[#faf3ed] hover:border-[#c4a98f]"
                            : "border-transparent bg-white hover:border-[#e7ded3] hover:bg-[#fcfaf7]"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                          isToday
                            ? "bg-[#2c2825] font-semibold text-white"
                            : isSelected
                              ? "font-semibold text-[#2c2825]"
                              : "text-[#65594e]"
                        }`}
                      >
                        {day.getDate()}
                      </span>

                      {isBlocked ? (
                        <div className="mt-1.5 flex w-full flex-col items-center gap-1 sm:items-start">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#bd8969]" />

                          <span className="hidden text-[10px] text-[#a17b60] sm:block">
                            Blocked
                          </span>

                          <span className="text-[9px] text-[#a17b60] sm:hidden">
                            <Ban size={11} />
                          </span>
                        </div>
                      ) : (
                        <span className="mt-2 hidden text-[10px] text-[#9ba58e] sm:block">
                          Available
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-4 border-t border-[#eee6dc] pt-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#9ba58e]" />
                <span className="text-[11px] text-[#887b6e]">
                  Available
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#bd8969]" />
                <span className="text-[11px] text-[#887b6e]">
                  Blocked by admin
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected date panel */}

        <div className="rounded-xl border border-[#e7ded3] bg-white p-5">
          <div className="mb-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#a08d79]">
              Selected date
            </p>

            <h3 className="mt-2 font-serif text-xl text-[#2c2825]">
              {formatDisplayDate(selectedDate)}
            </h3>
          </div>

          {selectedBlock ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border border-[#ead9ca] bg-[#faf3ed] p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f1e2d6] text-[#a17b60]">
                  <LockKeyhole size={17} />
                </div>

                <div>
                  <p className="text-sm font-medium text-[#745944]">
                    Date is blocked
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#a17b60]">
                    Customers cannot book this date
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-[#51473e]">
                  Reason / Note
                </Label>

                <Input
                  value={dateNotes}
                  onChange={(event) => setDateNotes(event.target.value)}
                  placeholder="e.g. Private event"
                  className="border-[#e7ded3] bg-white"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={
                    isSaving ||
                    dateNotes.trim() === (selectedBlock.notes ?? "")
                  }
                  onClick={handleUpdateNotes}
                  className="w-full border-[#d9cbbb] text-[#66594d]"
                >
                  {updateBlock.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Save note
                </Button>
              </div>

              <div className="border-t border-[#eee6dc] pt-4">
                <Button
                  type="button"
                  disabled={isSaving}
                  onClick={handleReopenDate}
                  className="w-full bg-[#2c2825] text-white hover:bg-[#403832]"
                >
                  {updateBlock.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Unlock className="mr-2 h-4 w-4" />
                  )}
                  Reopen this date
                </Button>

                <p className="mt-2 text-center text-[11px] text-[#998b7d]">
                  Customers will be able to book this date again.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border border-[#e2e9dc] bg-[#f4f7f1] p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e7eee0] text-[#718267]">
                  <Check size={17} />
                </div>

                <div>
                  <p className="text-sm font-medium text-[#58694d]">
                    Available by default
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#829075]">
                    This date has not been blocked.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-[#51473e]">
                  Reason / Note (optional)
                </Label>

                <Input
                  value={dateNotes}
                  onChange={(event) => setDateNotes(event.target.value)}
                  placeholder="e.g. Studio maintenance"
                  className="border-[#e7ded3] bg-white"
                />
              </div>

              <Button
                type="button"
                disabled={isSaving || !selectedDate}
                onClick={handleBlockDate}
                className="w-full bg-[#2c2825] text-white hover:bg-[#403832]"
              >
                {createBlock.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Ban className="mr-2 h-4 w-4" />
                )}
                Block this date
              </Button>

              <p className="text-center text-[11px] text-[#998b7d]">
                Blocking a date prevents customers from booking any time on
                that day.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Blocked dates list */}

      <div className="rounded-xl border border-[#e7ded3] bg-white">
        <div className="flex items-center justify-between border-b border-[#eee6dc] px-5 py-4">
          <div>
            <h2 className="font-serif text-lg text-[#2c2825]">
              Blocked dates
            </h2>
            <p className="mt-1 text-[11px] text-[#998b7d]">
              Dates you've made unavailable this month
            </p>
          </div>

          <span className="rounded-full bg-[#f5eee7] px-3 py-1 text-xs text-[#947c65]">
            {blockedDates.length}
          </span>
        </div>

        <div className="p-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-[#f5f0ea]"
                />
              ))}
            </div>
          ) : isError ? (
            <p className="py-5 text-center text-sm text-red-500">
              Unable to load blocked dates.
            </p>
          ) : sortedBlockedDates.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#edf2e9] text-[#718267]">
                <CalendarDays size={19} />
              </div>

              <p className="mt-3 text-sm font-medium text-[#51473e]">
                No blocked dates this month
              </p>

              <p className="mt-1 text-xs text-[#998b7d]">
                All dates are currently available by default.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedBlockedDates.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedDate(item.date);
                    setDateNotes(item.notes ?? "");
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${
                    selectedDate === item.date
                      ? "border-[#bda58e] bg-[#faf5ef]"
                      : "border-[#eee6dc] hover:border-[#d9cbbb] hover:bg-[#fcfaf7]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f5eee7] text-[#a17b60]">
                      <Ban size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#39322c]">
                        {formatDisplayDate(item.date)}
                      </p>

                      <p className="mt-0.5 truncate text-[11px] text-[#998b7d]">
                        {item.notes || "No reason provided"}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    size={16}
                    className="shrink-0 text-[#a99a89]"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvailabilityPage;
