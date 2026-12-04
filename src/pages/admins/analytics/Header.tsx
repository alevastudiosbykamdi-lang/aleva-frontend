const SectionHeader = ({
  title,
  note,
  action,
}: {
  title: string;
  note?: string;
  action?: React.ReactNode;
})  => {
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
export default SectionHeader