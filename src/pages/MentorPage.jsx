import InfoPageLayout from "./InfoPageLayout.jsx";

const mentorDetails = ["Lecturer, NHIT", "ME", "B.Tech CSE"];

export default function MentorPage() {
  return (
    <InfoPageLayout heading="Mentor" title="Ritam Bauri">
      <ul className="info-list">
        {mentorDetails.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
    </InfoPageLayout>
  );
}
