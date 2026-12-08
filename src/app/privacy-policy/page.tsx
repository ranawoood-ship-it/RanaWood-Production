import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function PrivacyPolicyPage() {
  const settings = getSiteSettings();

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F2EA]">
      <Header settings={settings} />
      <main className="mx-auto max-w-4xl px-6 pt-36 pb-20">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A44C]">
          Legal & Data Protection
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#E8D6A3] sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-xs text-[#F5F2EA]/60">
          Effective Year: 2026 • {settings.company_name}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#F5F2EA]/80">
          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you submit a booking request or client feedback on{" "}
              {settings.company_name}, we collect your name, mobile number, email
              address, event details, location, budget preferences, and review text
              solely to respond to your production enquiry and deliver requested
              creative services.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              2. How We Use Your Data
            </h2>
            <p className="mt-2">
              Booking details are routed to our studio management database and official
              production desk ({settings.email}) to prepare custom proposals, confirm
              event availability, and send booking acknowledgement emails. We never sell,
              rent, or trade client personal information to third parties.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              3. Portfolio Media & Client Consent
            </h2>
            <p className="mt-2">
              Photographs, films, and social media case studies displayed on this site
              are published with client authorization or clearly labelled as demonstration
              showcases. Clients may request private delivery or removal by contacting{" "}
              <a href={`mailto:${settings.email}`} className="text-[#E8D6A3] underline">
                {settings.email}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              4. Security & Cookies
            </h2>
            <p className="mt-2">
              Administrative sessions use signed HTTP-only cookies and rate limiting to
              prevent unauthorized access or automated spam submissions.
            </p>
          </section>
        </div>

        <div className="mt-10">
          <Link
            href="/"
            className="rounded-full border border-[#C9A44C]/50 px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-[#E8D6A3] hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
          >
            ← Back to Homepage
          </Link>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
