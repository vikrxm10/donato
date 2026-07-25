"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { 
  ShieldCheck, 
  Eye, 
  Zap, 
  CreditCard, 
  FileText, 
  Users, 
  ShieldAlert, 
  Bot, 
  ArrowRight,
  TrendingUp,
  Heart,
  Search
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const [donationCount, setDonationCount] = useState(24000000);
  const [donorCount, setDonorCount] = useState(9800);
  const [ngoCount, setNgoCount] = useState(480);
  const [livesCount, setLivesCount] = useState(49000);

  // Animate counters on load
  useEffect(() => {
    const interval = setInterval(() => {
      setDonationCount((prev) => (prev < 25000000 ? prev + 120000 : 25000000));
      setDonorCount((prev) => (prev < 10000 ? prev + 50 : 10000));
      setNgoCount((prev) => (prev < 500 ? prev + 2 : 500));
      setLivesCount((prev) => (prev < 50000 ? prev + 200 : 50000));
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      title: "Verified Requests",
      description: "AI duplicate scans and manual certificate audits guarantee that every campaign is legitimate.",
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
    },
    {
      title: "Transparent Tracking",
      description: "Funds reside in secure escrow wallets, releasing only when project milestones are hit.",
      icon: <Eye className="w-6 h-6 text-secondary" />,
    },
    {
      title: "Real-Time Updates",
      description: "Receive instant push feeds and photo logs as beneficiaries receive and utilize your grants.",
      icon: <Zap className="w-6 h-6 text-accent" />,
    },
    {
      title: "Secure Payments",
      description: "Stripe, Razorpay, and direct UPI QR rails with automated invoice generation.",
      icon: <CreditCard className="w-6 h-6 text-emerald-500" />,
    },
    {
      title: "Impact Reports",
      description: "View itemized receipts, purchase statements, and physical logs of campaign distribution.",
      icon: <FileText className="w-6 h-6 text-blue-500" />,
    },
    {
      title: "Community Support",
      description: "Review system, comments board, and peer verification logs reinforce transparency.",
      icon: <Users className="w-6 h-6 text-purple-500" />,
    },
    {
      title: "Fraud Prevention",
      description: "Text fingerprint matching and image hashes flag duplications or phishing.",
      icon: <ShieldAlert className="w-6 h-6 text-red-500" />,
    },
    {
      title: "AI Assistance",
      description: "Natural language cause queries and auto-suggested pledge budgets streamline giving.",
      icon: <Bot className="w-6 h-6 text-cyan-500" />,
    },
  ];

  const timeline = [
    { step: "Step 1", title: "Onboard & Register", desc: "Sign up as a Donor, registered NGO, or Beneficiary in seconds." },
    { step: "Step 2", title: "Verify Identity", desc: "Documents checked via admin panel and validated with trust scores." },
    { step: "Step 3", title: "Donate or Launch", desc: "Browse campaigns using semantic filters, or publish a funding request." },
    { step: "Step 4", title: "Secure Checkout", desc: "Donations route to local escrow. Platform service fees calculated at checkout." },
    { step: "Step 5", title: "Track Real-World Impact", desc: "Track funding releases and inspect itemized purchase reports." },
  ];

  return (
    <div className="relative overflow-x-hidden min-h-screen">
      {/* Background gradients */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6 max-w-4xl mx-auto"
        >
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>AI-Powered Verified Donation Marketplace</span>
          </span>
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Make Every <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Donation</span> Count
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            Connect directly with verified NGOs and people in need. Track every donation from start to impact.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/donor"
              className="px-8 py-3.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-[1.02]"
            >
              Donate Now
            </Link>
            <Link
              href="/beneficiary"
              className="px-8 py-3.5 bg-secondary hover:bg-secondary/95 text-white font-bold rounded-2xl shadow-lg shadow-secondary/25 hover:shadow-xl hover:shadow-secondary/30 transition-all duration-300 hover:scale-[1.02]"
            >
              Request Help
            </Link>
            <Link
              href="/donor?explore=true"
              className="px-8 py-3.5 bg-card border border-border text-foreground hover:bg-muted font-bold rounded-2xl transition-all duration-300 flex items-center space-x-2"
            >
              <Search className="w-4 h-4" />
              <span>Explore Causes</span>
            </Link>
          </div>
        </motion.div>

        {/* Counter Panels */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-6xl mx-auto mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm hover:border-border/80 transition-all duration-200">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-primary">
              ₹{(donationCount / 1000000).toFixed(1)}M+
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground font-semibold uppercase tracking-wider mt-2">
              Donations Raised
            </p>
          </div>

          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm hover:border-border/80 transition-all duration-200">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              {donorCount.toLocaleString()}+
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground font-semibold uppercase tracking-wider mt-2">
              Global Donors
            </p>
          </div>

          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm hover:border-border/80 transition-all duration-200">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-secondary">
              {ngoCount}+
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground font-semibold uppercase tracking-wider mt-2">
              Verified NGOs
            </p>
          </div>

          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm hover:border-border/80 transition-all duration-200">
            <h3 className="text-3xl sm:text-4xl font-extrabold text-foreground">
              {livesCount.toLocaleString()}+
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground font-semibold uppercase tracking-wider mt-2">
              Lives Impacted
            </p>
          </div>
        </motion.div>
      </section>

      {/* Premium Features Grid */}
      <section className="bg-muted/40 border-y border-border py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Platform Features Built on Trust
            </h2>
            <p className="text-muted-foreground font-medium">
              We leverage machine learning and distributed wallet ledgers to eliminate middleman margins.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="bg-card border border-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-muted border border-border flex items-center justify-center">
                    {feat.icon}
                  </div>
                  <h4 className="font-bold text-lg text-foreground">{feat.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works - Animated Timeline */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            The Journey of a Donation
          </h2>
          <p className="text-muted-foreground font-medium">
            Understand how our platform guarantees maximum efficiency and transparency at each stage.
          </p>
        </div>

        <div className="relative">
          {/* Vertical line connector on mobile, horizontal on desktop */}
          <div className="absolute top-1/2 left-4 md:left-0 right-0 h-0.5 bg-border -translate-y-1/2 -z-10 hidden md:block" />
          <div className="absolute top-0 bottom-0 left-6 w-0.5 bg-border -z-10 md:hidden" />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {timeline.map((item, idx) => (
              <div key={idx} className="flex flex-row md:flex-col items-start md:items-center text-left md:text-center space-x-4 md:space-x-0">
                {/* Step badge */}
                <div className="w-12 h-12 rounded-full bg-primary hover:bg-secondary text-white font-bold flex items-center justify-center shrink-0 border-4 border-background shadow-md transition-all duration-300">
                  {idx + 1}
                </div>
                
                {/* Step details */}
                <div className="pt-2 md:pt-6 space-y-2">
                  <span className="text-xs font-bold text-primary uppercase tracking-wider">
                    {item.step}
                  </span>
                  <h4 className="font-bold text-lg text-foreground">{item.title}</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic CTA Footer Callout */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-16 text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to make a difference?</h2>
          <p className="text-white/80 text-lg font-medium">
            Join thousands of active donors, verification bodies, and beneficiaries utilizing the DONATO marketplace.
          </p>
          <div className="pt-4 flex justify-center gap-4">
            <Link
              href="/donor"
              className="px-8 py-3.5 bg-white text-primary hover:bg-accent hover:text-foreground font-bold rounded-2xl shadow-xl transition-all duration-300"
            >
              Start Donating Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
