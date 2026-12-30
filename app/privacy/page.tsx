export default function PrivacyPolicy() {
  return (
    <div className="archive journal">
      <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
      <div className="privacy-copy">
        <p className="text-muted-foreground">Last updated: December 2026</p>

        <h2 className="mt-8 mb-4">Overview</h2>
        <p className="text-muted-foreground leading-relaxed">
          Welcome to zuhaibrashid.com. I respect your privacy and am committed to protecting any
          personal data you may share with me. This policy outlines what data is collected and how
          it is used.
        </p>

        <h2 className="mt-8 mb-4">Information Collection and Use</h2>
        <p className="text-muted-foreground leading-relaxed">
          This website may collect basic analytics data (like page views and visitor counts) to
          improve user experience. We use tools such as Vercel Analytics and Microsoft Clarity,
          which may collect anonymous usage data.
        </p>

        <h2 className="mt-8 mb-4">Third-Party Services</h2>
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
