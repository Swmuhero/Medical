import InfoPageLayout from "./InfoPageLayout.jsx";

export default function ContactPage() {
  return (
    <InfoPageLayout heading="Contact" title="Get In Touch">
      <ul className="info-list">
        <li>
          Email: <a href="mailto:Computer@nhit.in">Computer@nhit.in</a>
        </li>
      </ul>
    </InfoPageLayout>
  );
}
