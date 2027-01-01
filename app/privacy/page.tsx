export default function PrivacyPolicy() {
  return (
    <div className="archive journal">
      <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
      <div className="privacy-copy">
        <h2>Site analytics</h2>
        <p>
          I use Microsoft Clarity to see how visitors navigate the site, where they click and
          how far they scroll. Clarity can create heatmaps and masked recordings of page
          interactions. I mask contact forms and command searches and request that Clarity
          keep analytics and advertising cookies off.
        </p>
        <p>
          I skip Clarity if you previously declined analytics in this browser or if your
          browser sends a Do Not Track or Global Privacy Control signal. You can read more
          in the{" "}
          <a className="underline" href="https://privacy.microsoft.com/privacystatement">
            Microsoft Privacy Statement
          </a>.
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
