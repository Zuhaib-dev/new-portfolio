import { portfolioImage } from "@/lib/social-image";
import type { Metadata } from "next";
import ContactComponent from "@/components/contact";

export const metadata: Metadata = {
  title: "Contact | Zuhaib Rashid",
  description:
    "Get in touch with Zuhaib Rashid. I'm always open to new opportunities, collaborations, and discussions.",
  openGraph: {
    images: [portfolioImage],
    title: "Contact | Zuhaib Rashid",
    description: "Get in touch with Zuhaib Rashid. I'm always open to new opportunities.",
    url: "https://www.zuhaibrashid.com/contact",
    siteName: "Zuhaib Rashid Portfolio",
    type: "website",
  },
  twitter: {
    images: [portfolioImage],
    card: "summary_large_image",
    title: "Contact | Zuhaib Rashid",
    description: "Get in touch with Zuhaib Rashid.",
  },
};

export default function ContactPage() {
  return (
    <div className="archive">
      <ContactComponent standalone />
    </div>
  );
}
