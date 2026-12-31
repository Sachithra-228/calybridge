import { Curve } from "@/components/divider";

export function PageHero({ title, children, to = "#fff" }: { title: string; children: React.ReactNode; to?: string }) {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <h1>{title}</h1>
          <p>{children}</p>
        </div>
      </section>
      <Curve from="var(--blue)" to={to} />
    </>
  );
}
