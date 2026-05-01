import InfoPageLayout from "./InfoPageLayout.jsx";

const members = ["Sujata Mishra", "Liza Pradhan", "Riya Gupta", "Agniv Karmakar", "Rajmi Hasmi"];

export default function MembersPage() {
  return (
    <InfoPageLayout heading="Members" title="Project Members">
      <ul className="info-list">
        {members.map((member) => (
          <li key={member}>{member}</li>
        ))}
      </ul>
    </InfoPageLayout>
  );
}
