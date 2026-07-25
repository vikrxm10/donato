"use client";

import { useAppStore } from "@/lib/store";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from "recharts";
import { 
  ShieldAlert, 
  TrendingUp, 
  CreditCard, 
  DollarSign, 
  CheckCircle, 
  Users, 
  Settings, 
  ArrowRightLeft, 
  FileSpreadsheet, 
  Clock, 
  XCircle,
  HelpCircle,
  FileDown
} from "lucide-react";

export default function AdminDashboard() {
  const { user, setToast } = useAppStore();
  const [platformFee, setPlatformFee] = useState("2");
  
  // Simulated verification requests & pending list
  const [pendingNgos, setPendingNgos] = useState<any[]>([
    { id: "ngo_hope_id", name: "Hope Foundation", regNo: "NGO-12345-HOPE", doc: "hope_reg_cert.pdf" }
  ]);

  // Simulated pending donations in escrow
  const [escrowDonations, setEscrowDonations] = useState<any[]>([
    { id: "don_1", donorName: "Ananya Sharma", amount: 10000.0, campaignTitle: "Urgent Heart Surgery for Ramesh", status: "Donation Received" }
  ]);

  // 1. Fetch Analytics data via TanStack Query
  const { data: analytics, refetch: refetchAnalytics, isLoading } = useQuery<any>({
    queryKey: ["adminAnalytics"],
    queryFn: async () => {
      const res = await fetch("/api/admin/analytics");
      if (!res.ok) throw new Error("Failed to load analytics");
      return res.json();
    },
    enabled: !!user && user.role === "ADMIN",
  });

  const handleVerifyNgo = async (ngoId: string, status: "VERIFIED" | "REJECTED") => {
    try {
      const res = await fetch("/api/admin/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_NGO",
          targetId: ngoId,
          verifyStatus: status,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setToast({ message: `NGO successfully ${status.toLowerCase()}`, type: "success" });
        setPendingNgos((prev) => prev.filter((ngo) => ngo.id !== ngoId));
        refetchAnalytics();
      } else {
        setToast({ message: data.error || "Update failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during verification", type: "error" });
    }
  };

  const handleReleaseEscrow = async (donationId: string) => {
    try {
      const res = await fetch("/api/wallets/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RELEASE_ESCROW",
          donationId,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setToast({ message: data.message || "Escrow released successfully", type: "success" });
        setEscrowDonations((prev) => prev.filter((d) => d.id !== donationId));
        refetchAnalytics();
      } else {
        setToast({ message: data.error || "Release failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Network error during release", type: "error" });
    }
  };

  const handleExport = (format: "csv" | "xlsx" | "pdf") => {
    setToast({ message: `Exporting financial ledger in ${format.toUpperCase()} format...`, type: "info" });
    // In a real app we redirect to /api/admin/export?format=csv
  };

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <ShieldAlert className="w-16 h-16 text-muted-foreground mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-foreground">Admin Portal Access Restricted</h3>
        <p className="text-sm text-muted-foreground">
          Please use the <strong>TEST ROLES</strong> switcher in the top right header to simulate logging in as the Administrator.
        </p>
      </div>
    );
  }

  const stats = analytics?.summary || {
    totalDonations: 250000.0,
    platformFeeRevenue: 5000.0,
    subscriptionRevenue: 999.0,
    csrRevenue: 50000.0,
    totalRevenue: 55999.0,
    escrowBalance: 194000.0,
    usersCount: 7,
    ngoCount: 2,
    beneficiaryCount: 2,
  };

  const chartData = analytics?.charts?.monthlyGrowth || [
    { month: "Jan", donations: 30000, revenue: 600 },
    { month: "Feb", donations: 45000, revenue: 900 },
    { month: "Mar", donations: 70000, revenue: 1400 },
    { month: "Apr", donations: 110000, revenue: 2200 },
    { month: "May", donations: 180000, revenue: 3600 },
    { month: "Jun", donations: 250000, revenue: 5000 },
  ];

  const pieData = analytics?.charts?.categorySuccess || [
    { name: "Medical Relief", value: 180000 },
    { name: "Hunger & Nutrition", value: 45000 },
    { name: "Education", value: 25000 },
  ];

  const COLORS = ["#E53935", "#FF6B35", "#FFD166", "#10B981"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-slide-in">
      
      {/* Configuration & Export Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-card border border-border p-6 rounded-3xl shadow-sm">
        <div className="flex items-center space-x-3">
          <Settings className="w-5 h-5 text-primary shrink-0" />
          <div>
            <h3 className="font-extrabold text-sm text-foreground">SaaS Fee Settings</h3>
            <p className="text-xs text-muted-foreground">Adjust platform fee percentage applied at donor checkout.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={platformFee}
            onChange={(e) => {
              setPlatformFee(e.target.value);
              setToast({ message: `Platform service fee configured at ${e.target.value}%`, type: "success" });
            }}
            className="bg-muted text-foreground border border-border rounded-xl text-xs font-bold p-2.5 focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="0">0% (Fee-Free Mode)</option>
            <option value="1">1% Fee Split</option>
            <option value="2">2% Standard Fee</option>
            <option value="5">5% Maintenance Fee</option>
          </select>

          {/* Export tools */}
          <div className="flex space-x-1.5">
            <button
              onClick={() => handleExport("csv")}
              className="p-2.5 bg-muted hover:bg-border text-foreground rounded-xl text-xs font-bold border border-border transition-colors flex items-center space-x-1"
              title="Export CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={() => handleExport("xlsx")}
              className="p-2.5 bg-muted hover:bg-border text-foreground rounded-xl text-xs font-bold border border-border transition-colors flex items-center space-x-1"
              title="Export Excel"
            >
              <FileDown className="w-4 h-4 text-blue-500" />
              <span className="hidden sm:inline">Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* Admin stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-3xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Donations</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
            ₹{stats.totalDonations.toLocaleString()}
          </h2>
          <p className="text-[10px] text-green-500 font-medium mt-1">100% completed</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Platform Net Profit</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">
            ₹{stats.totalRevenue.toLocaleString()}
          </h2>
          <p className="text-[10px] text-muted-foreground mt-1">Fee+Sub+CSR Match</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-secondary uppercase tracking-widest font-mono">Escrow Holds Balance</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-secondary mt-1">
            ₹{stats.escrowBalance.toLocaleString()}
          </h2>
          <p className="text-[10px] text-muted-foreground mt-1">Awaiting release triggers</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-5 shadow-sm">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global Directory</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
            {stats.usersCount} Profiles
          </h2>
          <p className="text-[10px] text-muted-foreground mt-1">
            {stats.ngoCount} NGOs / {stats.beneficiaryCount} Bens
          </p>
        </div>
      </div>

      {/* Recharts Analytics Charts */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Line Curve: Donation Growth */}
        <div className="lg:col-span-2 bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-foreground flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-primary" /> Donation & Revenue Growth
          </h4>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="#888888" fontSize={11} />
                <YAxis stroke="#888888" fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="donations" name="Donations (₹)" stroke="#E53935" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="revenue" name="Platform Fee (₹)" stroke="#FF6B35" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie: Category Allocation */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-foreground flex items-center">
            <DollarSign className="w-4 h-4 mr-2 text-secondary" /> Category Distributions
          </h4>
          <div className="h-56 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pieData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => value ? `₹${Number(value).toLocaleString()}` : "₹0"} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs space-y-1.5">
            {pieData.map((entry: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center">
                <span className="flex items-center text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  {entry.name}
                </span>
                <span className="font-bold text-foreground">₹{entry.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Escrow Reconciliation & Verification Audits */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Reconciliation Release Panel */}
        <div className="lg:col-span-2 bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-foreground flex items-center">
            <ArrowRightLeft className="w-4 h-4 mr-2 text-secondary" /> Escrow Reconciliation Ledger
          </h4>
          <p className="text-xs text-muted-foreground">
            Release platform-held escrow sums to beneficiary/NGO wallets on verified milestone triggers.
          </p>

          <div className="overflow-x-auto">
            {escrowDonations.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                All escrow payouts cleared and verified.
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/80 text-muted-foreground pb-2">
                    <th className="py-2.5 px-3">Donor</th>
                    <th className="py-2.5 px-3">Campaign</th>
                    <th className="py-2.5 px-3">Pledge Gross</th>
                    <th className="py-2.5 px-3">Release Target</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {escrowDonations.map((d) => (
                    <tr key={d.id} className="hover:bg-muted/40">
                      <td className="py-3 px-3 font-semibold text-foreground">{d.donorName}</td>
                      <td className="py-3 px-3 text-muted-foreground max-w-[150px] truncate">{d.campaignTitle}</td>
                      <td className="py-3 px-3 font-bold text-foreground">₹{d.amount.toLocaleString()}</td>
                      <td className="py-3 px-3 text-muted-foreground">Beneficiary Wallet</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleReleaseEscrow(d.id)}
                          className="px-2.5 py-1 bg-primary text-white font-bold rounded-lg hover:bg-primary/95 transition-colors"
                        >
                          Release Net
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* NGO Onboard verification audits */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-foreground flex items-center">
            <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" /> Pending NGO Verifications
          </h4>
          <p className="text-xs text-muted-foreground">
            Audit legal registration numbers and websites to confirm NGO profiles.
          </p>

          <div className="space-y-4">
            {pendingNgos.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                No NGO verification requests currently pending.
              </div>
            ) : (
              pendingNgos.map((ngo) => (
                <div key={ngo.id} className="bg-muted p-4 rounded-2xl border border-border space-y-3">
                  <div className="space-y-1">
                    <h5 className="font-bold text-xs text-foreground">{ngo.name}</h5>
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase">ID: {ngo.regNo}</p>
                    <p className="text-[10px] text-primary font-medium hover:underline cursor-pointer">View legal_cert.pdf</p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyNgo(ngo.id, "VERIFIED")}
                      className="flex-1 py-1.5 bg-green-500 hover:bg-green-600 text-white font-bold text-[10px] rounded-lg transition-colors"
                    >
                      Approve NGO
                    </button>
                    <button
                      onClick={() => handleVerifyNgo(ngo.id, "REJECTED")}
                      className="flex-1 py-1.5 bg-red-500 hover:bg-red-600 text-white font-bold text-[10px] rounded-lg transition-colors"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* AI Anti-Fraud logs audit trail */}
      <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
        <h4 className="font-extrabold text-sm text-foreground flex items-center">
          <Clock className="w-4 h-4 mr-2 text-primary animate-pulse-slow" /> Platform Compliance & AI Audits
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 text-muted-foreground pb-2">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Trigger Entity</th>
                <th className="py-2.5 px-3">Security Action</th>
                <th className="py-2.5 px-3">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-muted-foreground">
              {analytics?.recentLogs?.map((log: any) => (
                <tr key={log.id} className="hover:bg-muted/40">
                  <td className="py-3 px-3 text-[10px]">{new Date(log.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-3 text-foreground font-semibold">{log.user?.name || "System"}</td>
                  <td className="py-3 px-3 font-semibold text-foreground uppercase text-[10px] tracking-wide">{log.action}</td>
                  <td className="py-3 px-3 leading-normal max-w-lg">{log.details}</td>
                </tr>
              )) || (
                <tr className="hover:bg-muted/40">
                  <td className="py-3 px-3 text-[10px]">June 22, 2026</td>
                  <td className="py-3 px-3 text-foreground font-semibold">Ananya Sharma</td>
                  <td className="py-3 px-3 font-semibold text-foreground uppercase text-[10px] tracking-wide">DONATION_COMPLETED</td>
                  <td className="py-3 px-3 leading-normal">Donation of ₹10,000 received for Campaign ID medical_campaign_id. Platform fee: ₹200. Beneficiary net: ₹9800.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
