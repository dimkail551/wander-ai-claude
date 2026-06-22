"use client";
import { Button } from "@/components/ui/button";
import { SignInButton, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Globe2, Plane, Landmark, Sparkles, Map, Shield, Zap,
  ArrowRight, MessageCircle, MapPin, CheckCircle2, Star,
} from "lucide-react";

/* ── animation helpers ── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};
const fadeIn = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.6 } },
};
const zoomIn = {
  hidden: { opacity: 0, scale: 0.92 },
  show:   { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};
const stagger = (delay = 0.07) => ({
  show: { transition: { staggerChildren: delay } },
});
const slideLeft = {
  hidden: { opacity: 0, x: -28 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

const useInView = { viewport: { once: true, amount: 0.2 } };

/* ── data ── */
const suggestions = [
  { label: "Romantic Getaway", icon: <Plane className="h-3.5 w-3.5" /> },
  { label: "Adventure Trip",   icon: <Landmark className="h-3.5 w-3.5" /> },
  { label: "Family Vacation",  icon: <Globe2 className="h-3.5 w-3.5" /> },
  { label: "Hidden Gems",      icon: <MapPin className="h-3.5 w-3.5" /> },
];

const features = [
  {
    icon: <MessageCircle className="h-6 w-6 text-primary" />,
    title: "Chat to Plan",
    desc: "Just talk. Our AI asks the right questions and builds your perfect itinerary in seconds.",
  },
  {
    icon: <Map className="h-6 w-6 text-primary" />,
    title: "Live 3D Map",
    desc: "Every hotel and activity pinned on an interactive 3D globe as your trip takes shape.",
  },
  {
    icon: <Zap className="h-6 w-6 text-primary" />,
    title: "Instant Itinerary",
    desc: "Full day-by-day plan, hotel picks, and budget breakdown — generated all at once.",
  },
  {
    icon: <Shield className="h-6 w-6 text-primary" />,
    title: "Secure & Private",
    desc: "Trips saved to your account only. Rate-limited and protected by Arcjet.",
  },
];

const steps = [
  { n: "1", title: "Tell the AI your dream", desc: "Start a chat — destination, travel style, budget, group. No forms at all." },
  { n: "2", title: "Get your complete plan", desc: "Hotels, a day-by-day itinerary, and a live map with every stop pinpointed." },
  { n: "3", title: "Save & explore", desc: "Your trip is saved. Revisit anytime, share the link, or plan your next trip." },
];

const stats = [
  { value: "~3 sec", label: "avg. trip generation" },
  { value: "100%", label: "free to use" },
  { value: "AI-first", label: "no forms needed" },
];

/* ── component ── */
export default function Hero() {
  const { user } = useUser();
  const router = useRouter();
  const goToTrip = () => router.push("/create-new-trip");

  const PrimaryCTA = user ? (
    <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
      <Button size="lg" className="gap-2 text-base px-8 shadow-lg shadow-primary/25" onClick={goToTrip}>
        <Sparkles className="h-4 w-4" /> Start Planning Free
      </Button>
    </motion.div>
  ) : (
    <SignInButton mode="modal">
      <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
        <Button size="lg" className="gap-2 text-base px-8 shadow-lg shadow-primary/25">
          <Sparkles className="h-4 w-4" /> Start Planning Free
        </Button>
      </motion.div>
    </SignInButton>
  );

  return (
    <main className="overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 pt-24 pb-24 gap-7">
        {/* background glow */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-5%,theme(colors.primary/12),transparent)]" />

        {/* badge */}
        <motion.div variants={zoomIn} initial="hidden" animate="show"
          className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold rounded-full px-3.5 py-1.5">
          <Sparkles className="h-3 w-3" /> AI-Powered Travel Planning — Free
        </motion.div>

        {/* headline */}
        <motion.h1 variants={fadeUp} initial="hidden" animate="show"
          className="max-w-3xl text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1]">
          Your Personal{" "}
          <span className="bg-gradient-to-r from-primary via-blue-500 to-primary bg-clip-text text-transparent">
            AI Trip Planner
          </span>
        </motion.h1>

        {/* subtext */}
        <motion.p variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.1 }}
          className="max-w-xl text-lg text-gray-500 leading-relaxed">
          Tell us where you want to go. WanderAI handles the rest — hotels, itineraries, live maps and more, in seconds.
        </motion.p>

        {/* CTAs */}
        <motion.div variants={fadeIn} initial="hidden" animate="show" transition={{ delay: 0.18 }}
          className="flex flex-wrap items-center justify-center gap-3">
          {PrimaryCTA}
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Button size="lg" variant="outline" className="gap-2 text-base px-8" asChild>
              <a href="#how-it-works">See How It Works <ArrowRight className="h-4 w-4" /></a>
            </Button>
          </motion.div>
        </motion.div>

        {/* suggestion chips */}
        <motion.div
          variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } } }}
          initial="hidden" animate="show"
          className="flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => {
            const chip = (
              <motion.button
                key={s.label}
                variants={zoomIn}
                whileHover={{ y: -2, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={user ? goToTrip : undefined}
                className="flex items-center gap-1.5 bg-white border rounded-full px-3.5 py-1.5 text-sm text-gray-600 shadow-sm hover:text-primary hover:border-primary hover:bg-primary/5 transition-colors">
                {s.icon} {s.label}
              </motion.button>
            );
            return user ? chip : <SignInButton key={s.label} mode="modal">{chip}</SignInButton>;
          })}
        </motion.div>

        {/* trust */}
        <motion.p variants={fadeIn} initial="hidden" animate="show" transition={{ delay: 0.5 }}
          className="text-xs text-gray-400 flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> No credit card required · Free forever
        </motion.p>
      </section>

      {/* ── STATS ── */}
      <section className="border-y bg-white py-8 px-4">
        <motion.div
          variants={stagger(0.1)}
          initial="hidden" whileInView="show" {...useInView}
          className="max-w-3xl mx-auto grid grid-cols-3 gap-4 text-center">
          {stats.map((s, i) => (
            <motion.div key={i} variants={zoomIn}>
              <p className="text-2xl font-extrabold text-primary">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section className="bg-gray-50 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" {...useInView}
            className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold">Everything you need to plan smarter</h2>
            <p className="text-gray-500 mt-2 text-sm">Built for travelers who want results, not endless forms.</p>
          </motion.div>

          <motion.div
            variants={stagger(0.08)}
            initial="hidden" whileInView="show" {...useInView}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp}
                whileHover={{ y: -4, boxShadow: "0 12px 32px -8px rgba(0,0,0,0.12)" }}
                className="bg-white rounded-2xl border p-5 shadow-sm cursor-default transition-shadow">
                <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-sm mb-1.5">{f.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" {...useInView}
            className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold">Plan a trip in 3 steps</h2>
            <p className="text-gray-500 mt-2 text-sm">No builders. No itinerary forms. Just a conversation.</p>
          </motion.div>

          <motion.div
            variants={stagger(0.12)}
            initial="hidden" whileInView="show" {...useInView}
            className="flex flex-col gap-4">
            {steps.map((s, i) => (
              <motion.div key={i} variants={slideLeft}
                whileHover={{ x: 4 }}
                className="flex items-start gap-4 bg-white border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow cursor-default">
                <div className="w-9 h-9 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center shrink-0 shadow-md shadow-primary/30">
                  {s.n}
                </div>
                <div>
                  <p className="font-semibold text-sm">{s.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="relative overflow-hidden bg-primary py-20 px-4 text-center text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,white/10,transparent)]" />
        <motion.div variants={zoomIn} initial="hidden" whileInView="show" {...useInView}
          className="relative max-w-xl mx-auto space-y-5">
          <div className="flex justify-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07, type: "spring", stiffness: 300 }} viewport={{ once: true }}>
                <Star className="h-4 w-4 fill-yellow-300 stroke-yellow-300" />
              </motion.div>
            ))}
          </div>
          <h2 className="text-2xl md:text-3xl font-bold">Ready to plan your next adventure?</h2>
          <p className="text-white/75 text-sm">Join travelers using WanderAI to plan smarter trips — completely free.</p>
          {user ? (
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-block">
              <Button size="lg" variant="secondary" className="gap-2 shadow-lg" onClick={goToTrip}>
                <Sparkles className="h-4 w-4" /> Plan My Trip Now
              </Button>
            </motion.div>
          ) : (
            <SignInButton mode="modal">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} className="inline-block">
                <Button size="lg" variant="secondary" className="gap-2 shadow-lg">
                  <Sparkles className="h-4 w-4" /> Get Started Free
                </Button>
              </motion.div>
            </SignInButton>
          )}
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t bg-white py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-bold text-lg tracking-tight text-gray-900">WanderAI</span>
            <p className="text-xs text-gray-400">Plan smarter trips with the power of AI.</p>
          </div>

          <nav className="flex flex-wrap justify-center gap-5 text-sm text-gray-500">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <a href="/pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="/contact-us" className="hover:text-primary transition-colors">Contact</a>
            <a href="/create-new-trip" className="hover:text-primary transition-colors">Create Trip</a>
            <a href="/my-trips" className="hover:text-primary transition-colors">My Trips</a>
          </nav>

          <p className="text-xs text-gray-400 text-center md:text-right">
            © {new Date().getFullYear()} WanderAI. Built with Next.js &amp; Claude AI.
          </p>
        </div>
      </footer>

    </main>
  );
}
