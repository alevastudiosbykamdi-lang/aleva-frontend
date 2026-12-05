
export default function AdminComingSoonPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F0E8] px-6 py-12">
      <div className="w-full max-w-xl text-center">
        <div className="mb-12 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-[#C9BBA9]" />
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#7B6B52]">
            Aleva
          </span>
          <span className="h-px w-10 bg-[#C9BBA9]" />
        </div>

        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#D5C8B8] px-4 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9E9180]" />
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#7B6B52]">
            Admin portal
          </span>
        </div>

        <h1 className="mb-5 font-serif text-5xl font-normal leading-tight text-[#2C2825] sm:text-6xl">
          The workspace
          <br />
          is coming soon.
        </h1>

        <p className="mx-auto mb-10 max-w-sm text-sm leading-7 text-[#7B6B52]">
          We're putting the finishing touches on the Aleva
          administration workspace. Soon, you'll be able to
          manage bookings, customers, orders and studio
          operations from one place.
        </p>

        <div className="mx-auto flex max-w-xs items-center justify-center gap-3 border-y border-[#D5C8B8] py-5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#9E9180]" />
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#7B6B52]">
            Workspace under development
          </span>
        </div>

        <p className="mt-16 text-[10px] uppercase tracking-[0.2em] text-[#9E9180]">
          Aleva Studio · Administration
        </p>
      </div>
    </main>
  );
}
