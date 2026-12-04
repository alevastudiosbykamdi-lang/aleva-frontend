interface PageTitle{
    title:string
}

const PageTitle = ({title}:PageTitle ) => {
  return (
    <div>
      <p className="mb-2 text-xs lg:text-3xl font-medium uppercase tracking-[0.15em] text-[#2c2825]">
        {title}
      </p>
    </div>
  );
};

export default PageTitle;
