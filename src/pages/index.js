import AboutPage from "./AboutPage.jsx";
import ConceptPage from "./ConceptPage.jsx";
import ContactPage from "./ContactPage.jsx";
import DesignersPage from "./DesignersPage.jsx";
import HomePage from "./HomePage.jsx";
import MembersPage from "./MembersPage.jsx";
import MentorPage from "./MentorPage.jsx";
import ThankYouPage from "./ThankYouPage.jsx";

export const pages = [
  {
    id: "home",
    label: "Home",
    hash: "#/",
    pageClass: "home-page",
    title: "Medical Survey",
    Component: HomePage
  },
  {
    id: "about",
    label: "About",
    hash: "#/about",
    pageClass: "about-page",
    title: "About - Medical Survey",
    Component: AboutPage
  },
  {
    id: "members",
    label: "Members",
    hash: "#/members",
    pageClass: "members-page",
    title: "Members - Medical Survey",
    Component: MembersPage
  },
  {
    id: "mentor",
    label: "Mentor",
    hash: "#/mentor",
    pageClass: "mentor-page",
    title: "Mentor - Medical Survey",
    Component: MentorPage
  },
  {
    id: "contact",
    label: "Contact",
    hash: "#/contact",
    pageClass: "contact-page",
    title: "Contact - Medical Survey",
    Component: ContactPage
  },
  {
    id: "designers",
    label: "Designers",
    hash: "#/designers",
    pageClass: "designers-page",
    title: "Designers - Medical Survey",
    Component: DesignersPage
  },
  {
    id: "concept",
    label: "Concept",
    hash: "#/concept",
    pageClass: "concept-page",
    title: "Concept - Medical Survey",
    Component: ConceptPage
  },
  {
    id: "thankyou",
    label: "Thank You",
    hash: "#/thankyou",
    pageClass: "thankyou-page",
    title: "Thank You - Medical Survey",
    Component: ThankYouPage
  }
];
