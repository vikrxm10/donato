"use client";

import { useAppStore } from "@/lib/store";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Heart, 
  PlusCircle, 
  AlertCircle, 
  HelpCircle, 
  MapPin, 
  Info, 
  Sparkles, 
  FileText, 
  CheckCircle,
  TrendingUp,
  BrainCircuit
} from "lucide-react";

export default function BeneficiaryDashboard() {
  const { user, setToast } = useAppStore();
  
  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [location, setLocation] = useState("");
  
  // Submit responses
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState<any>(null);

  // Payout forms
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankDetails, setBankDetails] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // 1. Fetch Categories for selection
  const { data: categories = [] } = useQuery<any[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch("/api/requests"); // dummy fetch or general
      // Since seed adds 4 categories, let's hardcode fallbacks, or query categories
      // We know category IDs from database, we can fetch all categories
      return [
        { id: "medical_rel", name: "Medical Relief" },
        { id: "education_rel", name: "Education & Literacy" },
        { id: "disaster_rel", name: "Disaster Recovery" },
        { id: "food_rel", name: "Hunger & Nutrition" }
      ];
    }
  });

  // 2. Fetch Beneficiary Campaigns & Wallet
  const { data: benData, refetch: refetchBen } = useQuery<any>({
    queryKey: ["benData", user?.id],
    queryFn: async () => {
      // In a real app we fetch matching beneficiary ID
      const res = await fetch("/api/requests?status=APPROVED");
      const campaigns = await res.json();
      
      return {
        campaigns: campaigns.slice(0, 1), // Ramesh heart surgery
        walletBalance: 80000.00,
        totalReceived: 80000.00,
      };
    },
    enabled: !!user,
  });

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !targetAmount) {
      setToast({ message: "Please fill in all required fields", type: "error" });
      return;
    }

    setIsSubmitting(true);
    setAiEvaluation(null);

    try {
      // Find category GUID. We map slugs or ids
      let finalCatId = categoryId;
      if (!finalCatId) {
        // Default to Medical Relief seed matching
        finalCatId = "medical_rel";
      }

      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          categoryId: finalCatId,
          targetAmount,
          location,
          images: ["https://images.unsplash.com/photo-1538108149393-fdfd812903b8?w=800"],
          proofDocuments: ["uploaded_proof_bill.pdf"]
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setToast({ message: data.message, type: "success" });
        setAiEvaluation(data.aiEvaluation);
        
        // Reset form
        setTitle("");
        setDescription("");
        setTargetAmount("");
        setLocation("");
        
        refetchBen();
      } else {
        setToast({ message: data.error || "Failed to create campaign", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during creation", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAmount || !bankDetails) {
      setToast({ message: "Please enter withdrawal amount and bank details", type: "error" });
      return;
    }

    setIsWithdrawing(true);
    try {
      const res = await fetch("/api/wallets/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "WITHDRAW_TO_BANK",
          amount: parseFloat(withdrawAmount),
          bankDetails,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setToast({ message: data.message, type: "success" });
        setWithdrawAmount("");
        setBankDetails("");
        refetchBen();
      } else {
        setToast({ message: data.error || "Withdrawal failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during withdrawal", type: "error" });
    } finally {
      setIsWithdrawing(false);
    }
  };

  if (!user || user.role !== "BENEFICIARY") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <Heart className="w-16 h-16 text-muted-foreground mx-auto" />
        <h3 className="text-xl font-bold text-foreground">Beneficiary Access Required</h3>
        <p className="text-sm text-muted-foreground">
          Please use the <strong>TEST ROLES</strong> switcher in the top right header to simulate logging in as a Beneficiary.
        </p>
      </div>
    );
  }

  const campaigns = benData?.campaigns || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-slide-in">
      
      {/* Top Section: Overview Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Wallet Payout Card */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">My Available Wallet Balance</span>
            <h2 className="text-4xl font-extrabold text-foreground">₹{(benData?.walletBalance || 0).toLocaleString()}</h2>
            <p className="text-xs text-muted-foreground">Total Escrow Released: ₹{(benData?.totalReceived || 0).toLocaleString()}</p>
          </div>
          
          <form onSubmit={handleWithdraw} className="mt-4 pt-4 border-t border-border/60 space-y-3">
            <input
              type="number"
              placeholder="Withdraw amount (₹)"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <input
              type="text"
              placeholder="Bank Details (IFSC, Account Number)"
              value={bankDetails}
              onChange={(e) => setBankDetails(e.target.value)}
              className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isWithdrawing}
              className="w-full py-2 bg-primary hover:bg-primary/95 text-white text-xs font-bold rounded-xl transition-colors"
            >
              {isWithdrawing ? "Processing..." : "Transfer to Bank"}
            </button>
          </form>
        </div>

        {/* AI Fraud Score Explanation */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between md:col-span-2">
          <div className="space-y-3">
            <h4 className="font-extrabold text-sm text-foreground flex items-center">
              <BrainCircuit className="w-5 h-5 mr-2 text-primary fill-primary/10" />
              <span>Real-Time AI Fraud Guard</span>
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              To avoid fraud, DONATO uses offline NLP to scan all new campaign requests for duplicate details, similar text matching, and unrealistic amounts. 
              If the AI returns a <strong>HIGH RISK</strong> score (over 60%), your campaign will be locked under admin review. Low-risk campaigns are auto-approved to get immediate support.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-border/60 pt-4 text-xs">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
              <span className="font-medium text-muted-foreground">Score &lt; 30%: Auto-Approve</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
              <span className="font-medium text-muted-foreground">Score &gt; 60%: Locked Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dash layout: Form vs Campaigns list */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Side: Create request form & AI scanner results */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-6">
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold text-foreground">Launch a Donation Request</h3>
              <p className="text-xs text-muted-foreground">Provide full diagnosis, hospital invoice scans, and details.</p>
            </div>

            <form onSubmit={handleCreateRequest} className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Request Title</label>
                <input
                  type="text"
                  placeholder="e.g. Hospital open-heart surgery funding for Ramesh"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Target Funding (INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 500000"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, India"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Detailed Cause Narrative</label>
                <textarea
                  placeholder="Please specify medical diagnosis, duration of sickness, invoice breakdowns..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary resize-none leading-relaxed"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Upload Diagnosis Proof Documents (Mock Upload)</label>
                <div className="border border-dashed border-border rounded-xl p-4 text-center bg-muted/30">
                  <p className="text-[10px] text-muted-foreground font-semibold">uploaded_proof_bill.pdf selected</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="sm:col-span-2 py-3 bg-primary hover:bg-primary/95 text-white text-xs font-bold rounded-xl transition-all duration-200 shadow-md shadow-primary/10"
              >
                {isSubmitting ? "Running AI Scans..." : "Submit to Fraud Detection Guard"}
              </button>
            </form>
          </div>

          {/* AI Scan evaluation results widget */}
          {aiEvaluation && (
            <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4 animate-scale-in">
              <h4 className="font-extrabold text-sm text-foreground flex items-center">
                <BrainCircuit className="w-5 h-5 mr-2 text-primary" />
                <span>AI Fraud Assessment Report</span>
              </h4>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-muted p-4 rounded-2xl border border-border">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Fraud Index Score</p>
                  <p className="text-3xl font-extrabold mt-1 text-foreground">
                    {aiEvaluation.fraudScore}%
                  </p>
                </div>
                <div className="bg-muted p-4 rounded-2xl border border-border">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Evaluated Risk</p>
                  <p className={`text-xl font-extrabold mt-1 ${
                    aiEvaluation.riskLevel === "HIGH" ? "text-red-500" : aiEvaluation.riskLevel === "MEDIUM" ? "text-amber-500" : "text-green-500"
                  }`}>
                    {aiEvaluation.riskLevel}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold text-foreground">Assessment Flags:</p>
                {aiEvaluation.flags.length === 0 ? (
                  <p className="text-xs text-green-500 font-semibold flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1 fill-current" /> No duplicate listings or text pattern warnings found. Auto-approved!
                  </p>
                ) : (
                  <ul className="text-xs text-muted-foreground space-y-1.5">
                    {aiEvaluation.flags.map((flag: string, idx: number) => (
                      <li key={idx} className="flex items-start">
                        <AlertCircle className="w-4 h-4 mr-2 text-amber-500 shrink-0" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Active Campaigns Status List */}
        <div className="space-y-6">
          <h3 className="text-lg font-extrabold text-foreground">My Campaigns</h3>

          {campaigns.length === 0 ? (
            <div className="bg-card border border-border rounded-3xl p-6 text-center text-muted-foreground text-xs">
              No requests submitted yet. Use the launcher panel.
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((camp: any) => {
                const progress = Math.round((camp.raisedAmount / camp.targetAmount) * 100);
                return (
                  <div key={camp.id} className="bg-card border border-border rounded-3xl p-5 shadow-sm space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="px-2 py-0.5 rounded-lg bg-green-500/10 text-green-500 border border-green-500/20">
                        {camp.status}
                      </span>
                      <span className="text-muted-foreground">ID: {camp.id.slice(0, 8)}</span>
                    </div>

                    <h4 className="font-bold text-xs text-foreground line-clamp-2">{camp.title}</h4>

                    <div className="space-y-1 pt-1">
                      <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${Math.min(100, progress)}%` }} />
                      </div>
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>{progress}% Raised</span>
                        <span>₹{camp.raisedAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
