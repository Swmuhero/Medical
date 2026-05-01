import InfoPageLayout from "./InfoPageLayout.jsx";

export default function ConceptPage() {
  return (
    <InfoPageLayout heading="Concept" title="Medical Survey">
      <p>
        The concept of this project is to collect medical survey information from different locations and convert the
        entries into meaningful visual data.
      </p>
      <p>Users can enter disease names, create a small survey sample, and view disease frequency with ratios and charts.</p>
    </InfoPageLayout>
  );
}
