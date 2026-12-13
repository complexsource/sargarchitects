import Link from "next/link";
import { data, entries } from "../lib";
import { Preferences } from "./Consent";

const documents: Record<string, string[][]> = {
  privacy: [
    [
      "Who handles your information",
      "Sarg Architect, Titanium Heights, Makarba, Ahmedabad, Gujarat 380015, India operates this website. This notice covers visitors and prospective clients. A commissioned project may involve separate records and terms.",
    ],
    [
      "What you share",
      "Planning tool entries are calculated in your browser. Downloaded briefs stay on your device until you share them. The enquiry form asks for your name, email, type of request, project or service, meeting preference and message. Use a general site location and leave out identity documents, financial records, confidential drawings and other people’s personal details. We use your information to respond, discuss scope and arrange meetings. A request does not subscribe you to marketing.",
    ],
    [
      "How messages reach us",
      "With “Continue in email”, the website creates a draft on your device. Review the address and contents before sending. The site does not submit that draft to its enquiry server. Your email application and provider may store drafts and sent mail. With “Send request”, our server checks the form and sends your details to the studio and a separate acknowledgement to your address. Hostinger Email handles SMTP delivery. If the studio uses the alternative Resend configuration, Resend processes the emails instead. The confirmation includes a reference, request type and topic.",
    ],
    [
      "Technical data and security",
      "Our hosting infrastructure receives request details such as IP address, browser information, requested URL and time to deliver and protect the site. The enquiry endpoint keeps a temporary counter keyed by a hash of the network address or a shared fallback. It limits requests in ten-minute windows. Hashed email and submission identifiers also help prevent repeated messages for up to ten minutes. Expired entries are cleared on subsequent requests or process restart. Please keep personal information out of URLs.",
    ],
    [
      "Optional services",
      "With your permission, Google may receive technical data when a map loads or analytics runs. Our own measurement events use page paths, engagement and performance information. They exclude the contents of enquiry fields. See the cookie policy for controls. Following external links such as LinkedIn or directions opens a separate service with its own terms.",
    ],
    [
      "Storage, providers and transfers",
      "There is no website database of enquiries. Correspondence can remain in our mailbox and project files for follow-up, delivery of agreed work, resolving disputes and applicable record-keeping requirements. Hosting, email and optional Google providers may process information in other countries and retain security logs or backups according to their own arrangements. We may disclose information where required by law.",
    ],
    [
      "Your choices and concerns",
      "You can withdraw optional permissions in Cookie settings. For a copy or summary of your information, correction, erasure, withdrawal of an enquiry, a nomination request or a grievance, email us from the address used for the enquiry. Include the approximate date and request type. We may need to verify your identity or retain records required by law. You may also raise unresolved concerns with the appropriate authority where applicable.",
    ],
    [
      "Children and updates",
      "This site is intended for adults arranging professional services. A parent or guardian can contact us to report a child’s submission. We review this notice when tools or practices change and show its revision date here.",
    ],
  ],
  cookies: [
    [
      "Essential storage",
      "The public site requires no account or sign-in cookie. We use a local storage entry called sarg.preferences.v1 to remember your analytics and maps choices and an expiry time for 180 days from your last save. It contains no form entries. Local storage stays in this browser on this site and is not automatically sent with requests.",
    ],
    [
      "Choosing what to allow",
      "Accept All enables both optional categories. Reject All leaves both off. Customise Preferences lets you set them separately and Save Preferences applies your choices. Closing the first notice leaves optional tools off for this page session. Selecting Allow Google Maps on a location panel enables maps only, preserving your existing analytics choice.",
    ],
    [
      "Audience measurement",
      "If analytics is enabled and configured, Google Analytics or Google Tag Manager loads. We measure page views, selected contact actions, project and service visits, scrolling, time on page, tour milestones, performance and errors. Google may receive device, network and referral information. Our event code excludes enquiry field values. The site does not require advertising cookies.",
    ],
    [
      "Analytics cookies",
      "Google Analytics may set _ga to distinguish browsers and _ga_ followed by a property identifier to track sessions. Our direct analytics integration requests a 180-day lifetime. Browser controls and settings of tags deployed through a container can change actual lifetimes. No analytics script is loaded without both permission and a configured identifier.",
    ],
    [
      "Embedded maps",
      "Allowing maps permits an embedded Google Maps frame on Contact and Ahmedabad Studio. Google then receives your IP address, browser information and map interactions and may access its own cookies, depending on your browser and Google account. The site does not request your device location. Directions and external map links work regardless of this setting.",
    ],
    [
      "Changing your mind",
      "Use Cookie settings in the footer at any time. Withdrawing maps removes the embedded frame. Withdrawing active analytics reloads the page to stop loaded scripts, so save any unsent text first. The site attempts to clear accessible first-party analytics cookies. It cannot remove cookies on Google domains or undo previous processing. Use your browser’s site data controls to clear those cookies.",
    ],
    [
      "Different browsers and devices",
      "Your preference applies only to this site in the current browser profile. Clearing local data or expiry brings back the notice. Where storage is unavailable, preferences are held in memory until a full reload. Browser restrictions can also prevent an allowed map or measurement script from loading.",
    ],
  ],
  terms: [
    [
      "Using this website",
      "Sarg Architect provides this portfolio and journal for people exploring architecture, interiors, landscape and related design services. Please use the site lawfully and respect the rights of creators, visitors and third parties.",
    ],
    [
      "Concept projects and visualisations",
      "The portfolio presents fictional design studies. Images, lighting, planting, furniture, walkthroughs and plans illustrate ideas. They do not document completed commissions or guarantee a particular appearance, size, performance, availability or cost. Colours and textures vary by screen and lighting.",
    ],
    [
      "Drawings and professional advice",
      "Do not use these plans or models for construction, procurement, permissions or structural decisions. Articles and FAQs offer general design guidance. A real site requires measured information, appropriate professional review, engineering and applicable local approvals.",
    ],
    [
      "Consultations and fees",
      "A form submission or email is a request. Wait for written confirmation before visiting. A separate appointment defines deliverables, responsibilities, revisions, fees, taxes, programme, site involvement and rights to use project documents. A confirmed conversation alone does not authorise work or establish a project fee.",
    ],
    [
      "Ownership and permitted use",
      "The studio and respective rights holders retain their rights to the identity, text, renders, drawings, models and code. You may share public links and keep provided downloads for private reference. Please request permission before publishing, adapting, selling or using our materials for another project, subject to uses permitted by law.",
    ],
    [
      "Your submissions",
      "Send accurate contact details and material you are entitled to share. We use submissions to assess your request and reply as described in the privacy policy. Do not submit confidential third-party material, unsolicited promotions or harmful content, or interfere with access or form controls.",
    ],
    [
      "Availability and external tools",
      "Interactive features depend on your browser, graphics hardware and network. We may update or withdraw content. Email, maps, directions and external resources rely on independent providers. Confirm routes, access and appointments directly before travelling.",
    ],
    [
      "Responsibility and changes",
      "Please report inaccuracies or access issues to the studio. Decisions about a property should be based on a professional assessment for that property. Nothing here limits rights or remedies that cannot lawfully be excluded. Changes to these website terms will appear here with a revised date. Separate signed agreements govern commissioned services.",
    ],
  ],
};
export default function Policies({ id }: { id: string }) {
  const sections = documents[id];
  return (
    <div className="policies">
      <aside>
        <small>Updated · 14 December 2026</small>
        {sections.map(([title], i) => (
          <a key={title} href={"#part-" + i}>
            {title}
          </a>
        ))}
        <Preferences />
      </aside>
      <div>
        {sections.map(([title, body], i) => (
          <section id={"part-" + i} key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        <h2>Contact and related policies</h2>
        <p>
          Write to Sarg Architect at {data.address} or email{" "}
          <a href={"mailto:" + data.email}>{data.email}</a>.
        </p>
        {id !== "terms" && (
          <p>
            Provider notices ·{" "}
            <a href="https://policies.google.com/privacy">Google privacy</a> ·{" "}
            <a href="https://policies.google.com/technologies/cookies">
              Google cookies
            </a>{" "}
            ·{" "}
            <a href="https://www.hostinger.com/legal/privacy-policy">
              Hostinger privacy
            </a>{" "}
            ·{" "}
            <a href="https://resend.com/legal/privacy-policy">Resend privacy</a>
          </p>
        )}
        <div className="filters">
          {Object.keys(documents)
            .filter((k) => k !== id)
            .map((k) => (
              <Link key={k} className="line" href={"/" + k}>
                {entries[k][0]}
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
