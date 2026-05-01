import InfoPageLayout from "./InfoPageLayout.jsx";

const designers = ["Riya Gupta", "Swapneel Mukherjee"];

export default function DesignersPage() {
  return (
    <InfoPageLayout heading="Designers" title="Website Designers">
      <ul className="info-list">
        {designers.map((designer) => (
          <li key={designer}>{designer}</li>
        ))}
      </ul>
    </InfoPageLayout>
  );
}
