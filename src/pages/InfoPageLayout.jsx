export default function InfoPageLayout({ heading, title, children }) {
  return (
    <>
      <h1 className="text-balance">{heading}</h1>
      <section className="content-card space-y-4">
        <h2>{title}</h2>
        {children}
      </section>
    </>
  );
}
