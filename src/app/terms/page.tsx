import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function TermsPage() {
  const settings = getSiteSettings();

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F2EA]">
      <Header settings={settings} />
      <main className="mx-auto max-w-4xl px-6 pt-36 pb-20">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A44C]">
          Service Agreement
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#E8D6A3] sm:text-5xl">
          Terms & Conditions
        </h1>
        <p className="mt-3 text-xs text-[#F5F2EA]/60">
          Effective Year: 2026 • {settings.company_name}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#F5F2EA]/80">
          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              1. Bookings & Custom Proposals
            </h2>
            <p className="mt-2">
              Submitting a booking enquiry generates a unique reference ID and initiates
              a custom project consultation. Production dates are confirmed only upon
              written agreement and advance retainer confirmation with{" "}
              {settings.company_name}.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              2. Creative Deliverables & Timelines
            </h2>
            <p className="mt-2">
              Post-production editing, color grading, film mastering, and photobook
              delivery timelines are tailored to each project&apos;s scale and outlined in
              your project proposal.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              3. Intellectual Property & Licensing
            </h2>
            <p className="mt-2">
              All raw footage, edited photographs, documentaries, and creative assets
              produced by {settings.company_name} remain subject to agreed commercial or
              personal usage rights specified per engagement.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-semibold text-[#C9A44C]">
              4. Contact for Clarifications
            </h2>
            <p className="mt-2">
              For contract or licensing enquiries, reach {settings.founder_name} at{" "}
              <a href={`mailto:${settings.founder_email}`} className="text-[#E8D6A3] underline">
                {settings.founder_email}
              </a>{" "}
              or call {settings.phone}.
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
