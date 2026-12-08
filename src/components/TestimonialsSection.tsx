"use client";

import { motion } from "framer-motion";
import { MessageSquareQuote, Send, Star } from "lucide-react";
import { useState } from "react";
import type { FeedbackItem } from "@/lib/types";
import { ALLOWED_SERVICES } from "@/lib/validation";

interface TestimonialsSectionProps {
  testimonials: FeedbackItem[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [serviceCategory, setServiceCategory] = useState("");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackNotice(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          rating,
          service_category: serviceCategory,
          message,
          website_url: websiteUrl,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setFeedbackNotice({
          type: "error",
          text: data.error || "Unable to submit feedback.",
        });
      } else {
        setFeedbackNotice({
          type: "success",
          text:
            data.message ||
            "Thank you! Your review has been saved and awaits admin approval.",
        });
        setName("");
        setRating(5);
        setServiceCategory("");
        setMessage("");
      }
    } catch {
      setFeedbackNotice({
        type: "error",
        text: "Network error while submitting feedback. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="testimonials"
      className="relative border-t border-[#C9A44C]/15 bg-[#0B0B0B] py-24 xl:pl-56"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-12 text-center"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A44C]">
            <MessageSquareQuote className="h-3.5 w-3.5" /> Verified Client Voices
          </span>
          <h2 className="mt-3 font-serif text-4xl font-bold tracking-wide text-[#F5F2EA] sm:text-5xl">
            WHAT OUR CLIENTS SAY
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#F5F2EA]/70">
            Real feedback from clients who partnered with RanaWood PRODUCTION. All
            published reviews are verified and approved by our editorial desk.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Approved Testimonials */}
          <div className="lg:col-span-7">
            {testimonials.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-[#C9A44C]/25 bg-[#171717]/70 p-10 text-center">
                <Star className="mb-3 h-8 w-8 text-[#C9A44C]/70" />
                <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
                  Be Our Next Verified Story
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-[#F5F2EA]/70">
                  We publish only authentic client reviews approved by our team — zero
                  fabricated testimonials. Share your experience with RanaWood
                  PRODUCTION using the feedback form.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {testimonials.map((t, idx) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="gold-border-glow flex flex-col justify-between rounded-2xl bg-[#171717] p-6"
                  >
                    <div>
                      <div className="flex items-center gap-1 text-[#C9A44C]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < t.rating ? "fill-[#C9A44C]" : "text-white/20"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-4 text-sm italic leading-relaxed text-[#F5F2EA]/85">
                        &ldquo;{t.message}&rdquo;
                      </p>
                    </div>
                    <div className="mt-5 border-t border-white/10 pt-3">
                      <div className="font-serif text-lg font-semibold text-[#E8D6A3]">
                        {t.customer_name}
                      </div>
                      {t.service_category && (
                        <div className="text-[11px] uppercase tracking-wider text-[#C9A44C]/80">
                          {t.service_category}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Feedback Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#C9A44C]/30 bg-[#171717] p-6 shadow-[0_0_40px_rgba(201,164,76,0.08)] sm:p-7"
            >
              <h3 className="font-serif text-2xl font-semibold text-[#E8D6A3]">
                Share Your Experience
              </h3>
              <p className="mt-1 text-xs text-[#F5F2EA]/65">
                Your feedback is stored in our database and published after admin approval.
              </p>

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

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E8D6A3]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E8D6A3]">
                    Star Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? "fill-[#C9A44C] text-[#C9A44C]"
                              : "text-white/25"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs text-[#E8D6A3]">{rating} / 5</span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E8D6A3]">
                    Project / Service Category (Optional)
                  </label>
                  <select
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                  >
                    <option value="">Select category (optional)</option>
                    {ALLOWED_SERVICES.map((svc) => (
                      <option key={svc} value={svc}>
                        {svc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#E8D6A3]">
                    Your Feedback *
                  </label>
                  <textarea
                    required
                    rows={4}
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your shoot, film, or brand experience..."
                    className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#F5F2EA] outline-none transition focus:border-[#C9A44C]"
                  />
                </div>

                {feedbackNotice && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs ${
                      feedbackNotice.type === "success"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                        : "border-red-500/40 bg-red-500/10 text-red-200"
                    }`}
                  >
                    {feedbackNotice.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0B0B0B] transition hover:shadow-[0_0_24px_rgba(201,164,76,0.45)] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? "SUBMITTING..." : "SUBMIT REVIEW"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
