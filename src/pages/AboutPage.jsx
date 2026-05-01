import InfoPageLayout from "./InfoPageLayout.jsx";

export default function AboutPage() {
  return (
    <InfoPageLayout heading="About" title="About This Website">
      <p>
        Medical Survey is a student project made to collect disease or prescription entries from a selected location and
        show the result in a simple dashboard.
      </p>
      <p>
        The website helps organize small health survey data, calculate live ratios, and display the information through
        tables and charts so the results are easy to understand.
      </p>
      <p>It is designed with a modern dark glass theme and different medical background visuals for each page.</p>
    </InfoPageLayout>
  );
}
