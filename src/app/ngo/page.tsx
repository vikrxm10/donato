"use client";

import { useAppStore } from "@/lib/store";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Building2, 
  TrendingUp, 
  CreditCard, 
  CheckCircle, 
  Award, 
  PlusCircle, 
  AlertCircle, 
  ShieldAlert, 
  ArrowDownToLine, 
  User, 
  Globe, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  X
} from "lucide-react";

export default function NgoDashboard() {
  const { user, setToast } = useAppStore();
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [bankDetails, setBankDetails] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);

  // NGO verification form state
  const [regNo, setRegNo] = useState("NGO-12345-HOPE");
  const [web, setWeb] = useState("https://hopefoundation.org");
  const [desc, setDesc] = useState("Providing healthcare and education to underprivileged children.");
  const [submittingVerify, setSubmittingVerify] = useState(false);

  // 1. Fetch NGO Campaigns & profile stats
  const { data: ngoData, refetch: refetchNgo } = useQuery<any>({
    queryKey: ["ngoData", user?.id],
    queryFn: async () => {
      // Fetch details from general API
      const res = await fetch("/api/requests?status=APPROVED");
      const campaigns = await res.json();
      // Filter campaigns managed by NGO (in a real app, filters by ngoId)
      // Since our seed maps hope@donato.com campaigns, let's filter or return them
      const myCampaigns = campaigns.filter((c: any) => c.ngoId !== null);
      
      return {
        campaigns: myCampaigns,
        walletBalance: 120000.00,
        totalRaised: 180000.00,
        trustScore: 92.5,
        subscription: {
          planName: "Premium Plan",
          status: "ACTIVE",
          price: "₹999/month",
          renewalDate: "July 22, 2026",
          features: ["Unlimited Campaigns", "Featured Campaigns Access", "Detailed Analytics Dashboard", "Priority Email Support"]
        }
      };
    },
    enabled: !!user,
  });

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAmount || !bankDetails) {
      setToast({ message: "Please enter amount and bank details", type: "error" });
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
        refetchNgo();
      } else {
        setToast({ message: data.error || "Withdrawal failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during payout", type: "error" });
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleUpgrade = async (planId: string) => {
    setIsUpgrading(true);
    try {
      const res = await fetch("/api/billing/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: planId, // mock plan Id
          billingCycle: "monthly"
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setToast({ message: data.message, type: "success" });
        setShowUpgradeModal(false);
        refetchNgo();
      } else {
        setToast({ message: data.error || "Subscription upgrade failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during SaaS upgrade", type: "error" });
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleVerifyRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingVerify(true);
    try {
      const res = await fetch("/api/ngo/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationNumber: regNo,
          website: web,
          description: desc,
          verificationDocumentUrl: "/documents/ngo/hope_reg_cert.pdf"
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setToast({ message: data.message, type: "success" });
      } else {
        setToast({ message: data.error || "Submission failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Submission failed", type: "error" });
    } finally {
      setSubmittingVerify(false);
    }
  };

  if (!user || user.role !== "NGO") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <Building2 className="w-16 h-16 text-muted-foreground mx-auto" />
        <h3 className="text-xl font-bold text-foreground">NGO Portal Required</h3>
        <p className="text-sm text-muted-foreground">
          Please use the <strong>TEST ROLES</strong> switcher in the top right header to simulate logging in as an NGO.
        </p>
      </div>
    );
  }

  const campaigns = ngoData?.campaigns || [];
  const subscription = ngoData?.subscription;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-slide-in">
      
      {/* Upper Grid: Wallet, Trust, Subscription */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Wallet & Payout */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">NGO Escrow Earnings</span>
            <h3 className="text-3xl font-extrabold text-foreground">₹{(ngoData?.walletBalance || 0).toLocaleString()}</h3>
            <p className="text-xs text-muted-foreground">Total Raised: ₹{(ngoData?.totalRaised || 0).toLocaleString()}</p>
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
              placeholder="Bank details (IFSC, Account No)"
              value={bankDetails}
              onChange={(e) => setBankDetails(e.target.value)}
              className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={isWithdrawing}
              className="w-full py-2 bg-primary hover:bg-primary/95 text-white text-xs font-bold rounded-xl transition-all duration-200"
            >
              {isWithdrawing ? "Authorizing Transfer..." : "Withdraw to Bank"}
            </button>
          </form>
        </div>

        {/* NGO Trust Score Tracker */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">NGO Trust Rating</span>
              <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-lg">High Trust</span>
            </div>
            
            <div className="text-center py-2 relative">
              <div className="text-5xl font-extrabold text-foreground">{ngoData?.trustScore || 0}%</div>
              <p className="text-xs text-muted-foreground mt-2">Ranked in top 5% of transparent NGOs</p>
            </div>
          </div>
          
          <div className="text-[10px] text-muted-foreground border-t border-border/60 pt-3 space-y-1">
            <div className="flex justify-between">
              <span>Audited Expense logs:</span>
              <span className="font-semibold text-foreground">100% complete</span>
            </div>
            <div className="flex justify-between">
              <span>Milestones tracked:</span>
              <span className="font-semibold text-foreground">4/4 verified</span>
            </div>
          </div>
        </div>

        {/* Subscription Billing Plan */}
        <div className="bg-gradient-to-br from-card to-muted border border-border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">SaaS Subscription</span>
            <h4 className="font-extrabold text-lg text-foreground">{subscription?.planName}</h4>
            <p className="text-xs text-muted-foreground">Price: {subscription?.price} (Status: {subscription?.status})</p>
            <p className="text-[11px] text-muted-foreground">Renewal Date: {subscription?.renewalDate}</p>
          </div>

          <div className="pt-4 border-t border-border/60 flex items-center justify-between">
            <button
              onClick={() => setShowUpgradeModal(true)}
              className="text-xs font-bold text-primary hover:text-primary-hover flex items-center"
            >
              Upgrade Plan <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Main campaigns listings */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Side: Campaigns List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-extrabold text-foreground">My Campaigns</h3>
            <span className="text-xs text-muted-foreground font-medium">Total: {campaigns.length} campaigns</span>
          </div>

          {campaigns.length === 0 ? (
            <div className="bg-card border border-border rounded-3xl p-8 text-center text-muted-foreground">
              No campaigns launched yet. Click 'Request Help' or create a request.
            </div>
          ) : (
            <div className="space-y-4">
              {campaigns.map((camp: any) => {
                const progress = Math.round((camp.raisedAmount / camp.targetAmount) * 100);
                return (
                  <div
                    key={camp.id}
                    className="bg-card border border-border rounded-3xl p-5 shadow-sm hover:border-border/80 transition-all duration-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                  >
                    <div className="space-y-2 grow">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-lg uppercase">
                          {camp.category?.name || "Medical"}
                        </span>
                        <span className="text-xs font-bold text-green-500">
                          {camp.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-foreground line-clamp-1">{camp.title}</h4>
                      
                      {/* progress */}
                      <div className="w-full max-w-sm space-y-1">
                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${Math.min(100, progress)}%` }} />
                        </div>
                        <div className="flex justify-between text-[10px] text-muted-foreground">
                          <span>{progress}% Raised</span>
                          <span>₹{camp.raisedAmount.toLocaleString()} / ₹{camp.targetAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <button className="text-[10px] px-3 py-1.5 bg-muted hover:bg-border text-foreground font-bold rounded-lg border border-border transition-colors">
                        Add Update
                      </button>
                      <button className="text-[10px] px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary font-bold rounded-lg transition-colors">
                        Promote (₹500)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Verification Documents Upload Form */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-5">
          <div className="space-y-1">
            <h4 className="font-extrabold text-base text-foreground">NGO Trust Verification</h4>
            <p className="text-xs text-muted-foreground">Submit valid registration certifications to secure high trust badges.</p>
          </div>

          <form onSubmit={handleVerifyRequest} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">NGO Registration ID</label>
              <input
                type="text"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Website</label>
              <input
                type="text"
                value={web}
                onChange={(e) => setWeb(e.target.value)}
                className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Mission Statement</label>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={3}
                className="w-full bg-muted text-foreground text-xs border border-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Legal registration cert (Mock PDF)</label>
              <div className="border border-dashed border-border hover:border-border/80 rounded-xl p-4 text-center cursor-pointer bg-muted/50 hover:bg-muted transition-colors">
                <span className="text-[10px] text-muted-foreground font-semibold">hope_reg_cert.pdf selected (Click to replace)</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingVerify}
              className="w-full py-2.5 bg-primary hover:bg-primary/95 text-white text-xs font-bold rounded-xl transition-all duration-200"
            >
              {submittingVerify ? "Submitting..." : "Submit Verification Audit"}
            </button>
          </form>
        </div>
      </div>

      {/* SaaS Upgrade Plan Modal Dialog */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-3xl w-full max-w-lg p-6 shadow-2xl relative animate-scale-in">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="text-lg font-bold text-foreground">Choose your SaaS plan</h3>
              <button onClick={() => setShowUpgradeModal(false)} className="p-1 hover:bg-muted rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="py-4 space-y-4">
              {/* Premium Plan options */}
              <div className="border border-primary rounded-2xl p-4 bg-primary/5 space-y-3 relative">
                <span className="absolute top-3 right-3 bg-primary text-white text-[9px] font-bold py-0.5 px-2 rounded-full uppercase">
                  RECOMMENDED
                </span>
                <h4 className="font-extrabold text-sm text-foreground">Premium Plan</h4>
                <p className="text-xs text-muted-foreground">₹999/month (or ₹9990 billed annually)</p>
                
                <ul className="text-xs text-muted-foreground space-y-1.5">
                  <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Unlimited Campaigns</li>
                  <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Featured Campaigns Promotions</li>
                  <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Advanced Analytics Charts</li>
                </ul>

                <button
                  onClick={() => handleUpgrade("premium_plan_id_seed")}
                  disabled={isUpgrading}
                  className="w-full py-2 bg-primary hover:bg-primary/95 text-white font-bold text-xs rounded-xl transition-all"
                >
                  {isUpgrading ? "Upgrading plan..." : "Purchase Upgrades (₹999)"}
                </button>
              </div>

              {/* Free Plan options */}
              <div className="border border-border rounded-2xl p-4 space-y-3">
                <h4 className="font-extrabold text-sm text-foreground">Free Plan</h4>
                <p className="text-xs text-muted-foreground">₹0/month</p>
                <p className="text-xs text-muted-foreground">Includes 1 active campaign, basic verification tags, standard email support.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
