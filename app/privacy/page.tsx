export default function PrivacyPolicy() {
  return (
    <div className="archive journal">
      <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
      <div className="privacy-copy">
        <h2>Optional analytics</h2>
        <p>
          If you choose Allow, I use PostHog to see which pages people visit, how they find
          the site and which projects lead to enquiries. PostHog uses browser storage to
          recognize repeat visits and groups activity by device, browser and approximate location.
          I also measure actions like résumé clicks and how far readers scroll through a post.
        </p>
        <p>
          PostHog can create click maps and play back a reconstruction of a visit. I mask
          input values and exclude contact forms and command searches from recordings.
          After a successful enquiry, I send a confirmation event with random visitor and
          session IDs. Your name, email and message stay out of that event.
        </p>
        <p>
          You can change your choice at the bottom of this page. Declining stops future
          PostHog tracking in this browser. I also respect Do Not Track and Global Privacy
          Control for PostHog.
        </p>
        <h2>Site reliability and visits</h2>
        <p>
          Separately, I use Sentry to diagnose errors and slow requests. It can receive
          technical details such as the affected page, browser and error stack. Sentry session
          recordings are off.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          We count a homepage visit once per browser tab session using a session storage flag.
          Our server sends CountAPI a shared counter name. It does not forward your IP address,
          cookies or a visitor identifier. The total includes 18,558 estimated visits from the previous site.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          We integrate with third-party services like GitHub API to display project statistics.
          These services have their own privacy policies governing data collection.
        </p>

        <h2 className="mt-8 mb-4">Contact</h2>
        <p className="text-muted-foreground leading-relaxed">
          If you have any questions about this Privacy Policy, please contact me at{" "}
          <a href="mailto:zuhaibrashid01@gmail.com" className="underline">
            zuhaibrashid01@gmail.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
