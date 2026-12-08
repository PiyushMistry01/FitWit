import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import axiosClient from "../api/axiosClient";
import { UseAppSelector } from "../app/hooks";

interface FAQItem {
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  {
    question: "What kind of products does FitWit offer?",
    answer:
      "We cover two main categories: daily consumables (protein powders, creatine, pre-workouts, and protein bars) and essential gym gear (gym bags, shakers, lifting gloves, and gym belts).",
  },
  {
    question: "Do I need an account before browsing the shop?",
    answer:
      "No, you can browse all products, check full product details, and filter items freely. You only need to sign in or create an account when you want to view your profile or complete checkout.",
  },
  {
    question: "How fast are orders dispatched after checkout?",
    answer:
      "All confirmed orders are packed and dispatched within 24–48 hours, with standard delivery taking 2–4 business days depending on your city.",
  },
  {
    question: "Can I update item quantities or remove products from my cart?",
    answer:
      "Yes, your cart stays updated across the store so you can adjust quantities, remove items, and see your running total anytime before placing the order.",
  },
];

export default function FAQs() {
  const user = UseAppSelector((state) => state.auth.user);

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [showAskBox, setShowAskBox] = useState(false);
  const [authWarning, setAuthWarning] = useState(false);

  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  const handleAskClick = () => {
    setFeedback(null);
    if (!user) {
      setAuthWarning(true);
      setShowAskBox(false);
      return;
    }
    setAuthWarning(false);
    setShowAskBox((prev) => !prev);
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!user) {
      setAuthWarning(true);
      setShowAskBox(false);
      return;
    }

    if (!question.trim()) {
      setFeedback({ type: "error", text: "Please type your question first." });
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await axiosClient.post("/messages", {
        userId: user.id,
        name: user.name,
        email: user.email ?? "",
        question: question.trim(),
      });

      setQuestion("");
      setFeedback({
        type: "success",
        text: data.message || "Question submitted successfully!",
      });
    } catch (err) {
      const errMsg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : "Failed to submit question. Please try again.";
      setFeedback({ type: "error", text: errMsg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-full scroll-mt-26 px-4 pb-8 sm:px-6" id="FAQs">
      <div className="rounded-3xl border-3 border-zinc-700 bg-zinc-950 p-6 text-white sm:p-10">
        <span className="inline-block rounded-full bg-purple-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-purple-300">
          FAQs
        </span>

        <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
          Frequently Asked Questions
        </h2>

        <div className="mt-6 space-y-4">
          {faqData.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className="rounded-2xl border-3 border-zinc-700/50 bg-zinc-900/80 transition hover:border-purple-400"
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-base font-semibold text-white sm:text-base">
                    {faq.question}
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500 text-xl font-bold text-zinc-950">
                    {isOpen ? (
                      <span className="mb-1">−</span>
                    ) : (
                      <span className="mb-1">+</span>
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-zinc-800 px-5 pb-4 pt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Ask a Question Section below last FAQ */}
        <div className="mt-6 rounded-2xl border-2 border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-base font-bold text-white">
                Still have a question?
              </p>
              <p className="text-xs text-zinc-400 sm:text-sm">
                Drop your query directly and our team will review it.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAskClick}
              className="self-start rounded-xl bg-purple-500 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-purple-400 sm:self-auto"
            >
              {showAskBox && user ? "Close" : "Ask a Question"}
            </button>
          </div>

          {/* Prompt to Sign In if clicked while logged out */}
          {authWarning && !user && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
              <span>Please sign in to submit your question.</span>
              <Link
                to="/signorlog"
                className="rounded-lg bg-purple-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-purple-400"
              >
                Sign In &rarr;
              </Link>
            </div>
          )}

          {/* Question Form when signed in */}
          {showAskBox && user && (
            <form onSubmit={handleQuestionSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Asking as <span className="font-semibold text-purple-300">{user.name}</span>
                </label>
                <textarea
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Write your question here..."
                  className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none"
                />
              </div>

              {feedback && (
                <p
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium sm:text-sm ${
                    feedback.type === "error"
                      ? "border-red-500/50 bg-red-950/50 text-red-200"
                      : "border-purple-500/50 bg-purple-950/50 text-purple-200"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-purple-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Submit Question"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}