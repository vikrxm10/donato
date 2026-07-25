"use client";

import { useAppStore } from "@/lib/store";
import { useState } from "react";
import { X, CreditCard, ShieldCheck, Heart, Info, QrCode } from "lucide-react";
import confetti from "canvas-confetti";

export default function CheckoutModal() {
  const { checkoutCampaign, setCheckoutCampaign, checkoutAmount, setCheckoutAmount, isAnonymous, setIsAnonymous, setToast } = useAppStore();
  const [gateway, setGateway] = useState<"STRIPE" | "RAZORPAY" | "UPI">("STRIPE");
  const [donationType, setDonationType] = useState<"one-time" | "monthly">("one-time");
  const [isProcessing, setIsProcessing] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);

  if (!checkoutCampaign) return null;

  // Platform service fee split calculations (standard 2%)
  const feePercent = 2.0;
  const platformFee = Math.round((checkoutAmount * feePercent) / 100 * 100) / 100;
  const netAmount = checkoutAmount - platformFee;

  const handlePayment = async () => {
    if (checkoutAmount <= 0) {
      setToast({ message: "Please enter a valid donation amount", type: "error" });
      return;
    }

    setIsProcessing(true);

    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: checkoutCampaign.id,
          amount: checkoutAmount,
          isAnonymous,
          paymentGateway: gateway,
          serviceFeePercent: feePercent,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setSuccessData(data);
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
        });
        setToast({ message: "Thank you! Donation successful.", type: "success" });
      } else {
        setToast({ message: data.error || "Payment failed", type: "error" });
      }
    } catch (e) {
      setToast({ message: "Failed to process transaction", type: "error" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setCheckoutCampaign(null);
    setSuccessData(null);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-3xl w-full max-w-lg p-6 shadow-2xl relative animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center space-x-2 text-primary font-bold">
            <Heart className="w-5 h-5 fill-current" />
            <h3 className="text-lg text-foreground">Make a Donation</h3>
          </div>
          <button onClick={handleClose} className="p-1 hover:bg-muted rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Screen */}
        {successData ? (
          <div className="py-8 text-center space-y-6">
            <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto text-2xl">
              🎉
            </div>
            <div className="space-y-2">
              <h4 className="text-2xl font-extrabold text-foreground">Payment Confirmed!</h4>
              <p className="text-sm text-muted-foreground">
                Your payment was processed successfully. Thank you for your kindness!
              </p>
            </div>

            <div className="bg-muted p-4 rounded-2xl border border-border/80 text-left space-y-2.5 max-w-sm mx-auto">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Transaction ID:</span>
                <span className="font-semibold text-foreground font-mono">{successData.donation.id.slice(0, 18)}...</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Amount Pledged:</span>
                <span className="font-bold text-foreground">₹{successData.donation.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground border-b border-border pb-2">
                <span>Platform Fee ({feePercent}%):</span>
                <span className="font-semibold text-foreground">₹{successData.fee}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold">
                <span>Beneficiary Net:</span>
                <span className="text-secondary">₹{successData.netAmount}</span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={successData.donation.receiptUrl}
                download
                className="block w-full text-center py-2.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl text-sm transition-all duration-200"
              >
                Download Donation Receipt
              </a>
              <a
                href={successData.donation.taxCertificateUrl}
                download
                className="block w-full text-center py-2.5 bg-card border border-border text-foreground hover:bg-muted font-bold rounded-xl text-sm transition-all duration-200"
              >
                Download 80G Tax Certificate
              </a>
            </div>
          </div>
        ) : (
          /* Payment Form */
          <div className="py-4 space-y-6">
            <div>
              <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">Supporting Cause</p>
              <h4 className="font-bold text-base text-foreground line-clamp-1">{checkoutCampaign.title}</h4>
            </div>

            {/* Donation Type selector */}
            <div className="flex space-x-2">
              <button
                onClick={() => setDonationType("one-time")}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  donationType === "one-time" ? "bg-primary text-white" : "bg-muted text-foreground border border-border"
                }`}
              >
                One-Time Pledge
              </button>
              <button
                onClick={() => setDonationType("monthly")}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-200 ${
                  donationType === "monthly" ? "bg-secondary text-white" : "bg-muted text-foreground border border-border"
                }`}
              >
                Monthly Support
              </button>
            </div>

            {/* Donation Amount config */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Amount (INR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-foreground">₹</span>
                <input
                  type="number"
                  value={checkoutAmount}
                  onChange={(e) => setCheckoutAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-muted border border-border rounded-xl pl-8 pr-4 py-3 font-extrabold text-lg text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="flex gap-2">
                {[500, 1000, 2000, 5000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setCheckoutAmount(amt)}
                    className="bg-muted hover:bg-border text-foreground font-bold text-xs py-1.5 px-3 rounded-lg transition-colors"
                  >
                    +₹{amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Platform fee breakdown disclosure */}
            <div className="bg-muted/70 rounded-2xl p-4 border border-border/60 text-xs space-y-2 text-muted-foreground">
              <div className="flex justify-between">
                <span>Platform Service Fee ({feePercent}%):</span>
                <span className="font-semibold text-foreground">₹{platformFee}</span>
              </div>
              <div className="flex justify-between border-t border-border/40 pt-2 text-sm font-semibold">
                <span className="text-foreground">Net to Beneficiary:</span>
                <span className="text-secondary">₹{netAmount}</span>
              </div>
              <p className="text-[10px] text-muted-foreground flex items-center pt-1 leading-normal">
                <Info className="w-3 h-3 mr-1 shrink-0 text-primary" />
                This fee keeps DONATO's validation servers and AI fraud checks operational.
              </p>
            </div>

            {/* Select Gateway */}
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setGateway("STRIPE")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all duration-200 ${
                    gateway === "STRIPE" ? "bg-primary/5 text-primary border-primary" : "bg-card text-foreground border-border hover:bg-muted"
                  }`}
                >
                  <CreditCard className="w-4 h-4 mb-1" />
                  Stripe Card
                </button>
                <button
                  onClick={() => setGateway("RAZORPAY")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all duration-200 ${
                    gateway === "RAZORPAY" ? "bg-primary/5 text-primary border-primary" : "bg-card text-foreground border-border hover:bg-muted"
                  }`}
                >
                  <CreditCard className="w-4 h-4 mb-1 text-secondary" />
                  Razorpay
                </button>
                <button
                  onClick={() => setGateway("UPI")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all duration-200 ${
                    gateway === "UPI" ? "bg-primary/5 text-primary border-primary" : "bg-card text-foreground border-border hover:bg-muted"
                  }`}
                >
                  <QrCode className="w-4 h-4 mb-1 text-accent" />
                  UPI QR Code
                </button>
              </div>
            </div>

            {/* UPI QR Display Simulator */}
            {gateway === "UPI" && (
              <div className="bg-muted p-4 rounded-2xl border border-border text-center space-y-2 animate-slide-in">
                <div className="w-32 h-32 bg-white rounded-xl border border-border flex items-center justify-center mx-auto shadow-sm">
                  {/* Generated QR Mock */}
                  <div className="w-28 h-28 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-foreground to-muted-foreground flex items-center justify-center text-[10px] text-white font-mono rounded">
                    UPI: ₹{checkoutAmount}
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground">Scan QR with GPay, PhonePe, or Paytm</p>
              </div>
            )}

            {/* Anonymous Toggle */}
            <label className="flex items-center space-x-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4.5 h-4.5 accent-primary rounded cursor-pointer"
              />
              <span className="text-xs text-foreground font-semibold">Make donation anonymous</span>
            </label>

            {/* Action button */}
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="w-full py-3.5 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl text-sm transition-all duration-200 shadow-md shadow-primary/20 hover:scale-[1.01] flex items-center justify-center disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              {isProcessing ? "Authorizing Security..." : `Confirm Pledge of ₹${checkoutAmount}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
