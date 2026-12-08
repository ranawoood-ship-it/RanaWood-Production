"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MessageCircle, Send, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import type { Booking, SiteSettings } from "@/lib/types";
import { ALLOWED_SERVICES } from "@/lib/validation";

interface BookingSectionProps {
  settings: SiteSettings;
  preselectedService?: string;
}

export function BookingSection({
  settings,
  preselectedService,
}: BookingSectionProps) {
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState<string>("Wedding Shoot");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  // Lightweight deterministic anti-spam math verification
  const [challenge, setChallenge] = useState({ a: 4, b: 3 });
  const [humanAnswer, setHumanAnswer] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setChallenge({
      a: Math.floor(2 + Math.random() * 7),
      b: Math.floor(2 + Math.random() * 7),
    });
  }, []);

  useEffect(() => {
    if (preselectedService) {
      const matched = ALLOWED_SERVICES.find(
        (s) => s.toLowerCase() === preselectedService.toLowerCase()
      );
      if (matched) setServiceType(matched);
      else if (preselectedService.toLowerCase().includes("wedding")) {
        setServiceType("Wedding Shoot");
      }
    }
  }, [preselectedService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile_number: mobileNumber,
          email,
          service_type: serviceType,
          event_date: eventDate,
          event_location: eventLocation,
          event_description: eventDescription,
          estimated_budget: estimatedBudget,
          additional_requirements: additionalRequirements,
          website_url: websiteUrl,
          human_check_answer: Number(humanAnswer),
          human_check_expected: challenge.a + challenge.b,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        booking?: Booking;
        error?: string;
      };

      if (!res.ok || !data.booking) {
        setErrorMsg(data.error || "Unable to submit booking request.");
      } else {
        setConfirmedBooking(data.booking);
        setFullName("");
        setMobileNumber("");
        setEmail("");
        setEventDate("");
        setEventLocation("");
        setEventDescription("");
        setEstimatedBudget("");
        setAdditionalRequirements("");
        setHumanAnswer("");
      }
    } catch {
      setErrorMsg("Network error while sending booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = confirmedBooking
    ? encodeURIComponent(
        `Hello ${settings.company_name}, I submitted booking request ${confirmedBooking.booking_code} for ${confirmedBooking.service_type} on ${confirmedBooking.event_date} at ${confirmedBooking.event_location}. Name: ${confirmedBooking.full_name}`
      )
    : encodeURIComponent(
        `Hello ${settings.company_name}, I would like to discuss a custom photography/filmmaking booking.`
      );

  const whatsappUrl = `https://wa.me/${settings.whatsapp_number}?text=${whatsappText}`;

  return (
    <section
      id="booking"
      className="relative border-t border-[#C9A44C]/15 bg-[#111111] py-24 xl:pl-56"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-12 text-center"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A44C]">
            Reserve Your Dates
          </span>
          <h2 className="mt-3 font-serif text-4xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl">
            LET&apos;S CREATE SOMETHING UNFORGETTABLE.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#F5F2EA]/75 sm:text-base">
            Tell us about your event and let our creative team bring your vision to
            life.
          </p>
        </motion.div>

        {confirmedBooking ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl border border-[#C9A44C]/50 bg-[#171717] p-8 text-center shadow-[0_0_50px_rgba(201,164,76,0.18)] sm:p-12"
          >
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h3 className="mt-4 font-serif text-3xl font-bold text-[#E8D6A3]">
              Booking Request Confirmed
            </h3>
            <p className="mt-2 text-sm text-[#F5F2EA]/80">
              Your unique Booking Reference ID is:
            </p>
            <div className="mt-3 inline-block rounded-full border border-[#C9A44C] bg-[#0B0B0B] px-6 py-2 font-mono text-lg font-bold tracking-widest text-[#C9A44C]">
              {confirmedBooking.booking_code}
            </div>

            <div className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#0B0B0B]/80 p-5 text-left text-xs sm:grid-cols-2">
              <div>
                <span className="text-[#C9A44C]">Client:</span>{" "}
                {confirmedBooking.full_name}
              </div>
              <div>
                <span className="text-[#C9A44C]">Service:</span>{" "}
                {confirmedBooking.service_type}
              </div>
              <div>
                <span className="text-[#C9A44C]">Event Date:</span>{" "}
                {confirmedBooking.event_date}
              </div>
              <div>
                <span className="text-[#C9A44C]">Location:</span>{" "}
                {confirmedBooking.event_location}
              </div>
            </div>

            <p className="mx-auto mt-5 max-w-lg text-xs text-[#F5F2EA]/70">
              A studio notification has been dispatched to{" "}
              <span className="text-[#E8D6A3]">{settings.booking_recipient_email}</span>{" "}
              and an acknowledgement email has been generated for{" "}
              <span className="text-[#E8D6A3]">{confirmedBooking.email}</span>.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Connect on WhatsApp Now
              </a>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="rounded-full border border-[#C9A44C]/50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D6A3] transition hover:bg-[#C9A44C] hover:text-[#0B0B0B]"
              >
                Submit Another Request
              </button>
            </div>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#C9A44C]/35 bg-[#171717] p-6 shadow-[0_0_45px_rgba(201,164,76,0.1)] sm:p-10"
          >
            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="+91 7070787574"
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Type of Service *
                </label>
                <select
                  required
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                >
                  {ALLOWED_SERVICES.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Event Location *
                </label>
                <input
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="City, Venue or Destination"
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Event Description *
                </label>
                <textarea
                  required
                  rows={4}
                  minLength={10}
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  placeholder="Share ceremony schedule, deliverables, brand moodboard, or film vision..."
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Estimated Budget (Optional)
                </label>
                <input
                  type="text"
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  placeholder="e.g. Custom / ₹1L – ₹5L+"
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
                  Additional Requirements
                </label>
                <input
                  type="text"
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="Drone, multi-cam, same-day edit, etc."
                  className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                />
              </div>

              {/* Anti-Spam Verification */}
              <div className="sm:col-span-2">
                <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 text-xs text-[#E8D6A3]">
                    <ShieldCheck className="h-4 w-4 text-[#C9A44C]" />
                    <span>
                      Spam Protection Check: What is{" "}
                      <strong>
                        {challenge.a} + {challenge.b}
                      </strong>
                      ?
                    </span>
                  </div>
                  <input
                    type="number"
                    required
                    value={humanAnswer}
                    onChange={(e) => setHumanAnswer(e.target.value)}
                    placeholder="Answer"
                    className="w-28 rounded-lg border border-[#C9A44C]/35 bg-[#171717] px-3 py-1.5 text-center text-sm text-[#F5F2EA] outline-none focus:border-[#C9A44C]"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                {errorMsg}
              </div>
            )}

            <div className="mt-7 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-400 transition hover:text-emerald-300"
              >
                <MessageCircle className="h-4 w-4" />
                Prefer instant chat? WhatsApp Us
              </a>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#C9A44C] via-[#E8D6A3] to-[#C9A44C] px-9 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0B] shadow-[0_0_28px_rgba(201,164,76,0.35)] transition hover:scale-[1.02] disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {submitting ? "DISPATCHING REQUEST..." : "SEND BOOKING REQUEST"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
