import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not defined in env");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Start seeding...");

  // 1. Clean database (just in case)
  await prisma.auditLog.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.platformRevenue.deleteMany();
  await prisma.ngoSubscription.deleteMany();
  await prisma.subscriptionPlan.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.featuredCampaign.deleteMany();
  await prisma.corporateSponsor.deleteMany();
  await prisma.impactReport.deleteMany();
  await prisma.donationRequest.deleteMany();
  await prisma.category.deleteMany();
  await prisma.review.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.ngo.deleteMany();
  await prisma.beneficiary.deleteMany();
  await prisma.user.deleteMany();
  await prisma.badge.deleteMany();

  // 2. Hash password
  const passwordHash = await bcrypt.hash("password123", 10);

  // 3. Create Badges
  console.log("Creating Badges...");
  const badge1 = await prisma.badge.create({
    data: {
      name: "First Giver",
      description: "Awarded for making your first donation on DONATO",
      iconUrl: "🎖️",
    },
  });
  const badge2 = await prisma.badge.create({
    data: {
      name: "Healthcare Champion",
      description: "Donated ₹5,000 or more to healthcare campaigns",
      iconUrl: "🩺",
    },
  });
  const badge3 = await prisma.badge.create({
    data: {
      name: "Philanthropist Elite",
      description: "Donated over ₹25,000 in total tracking updates",
      iconUrl: "💎",
    },
  });

  // 4. Create Categories
  console.log("Creating Categories...");
  const catMedical = await prisma.category.create({
    data: { name: "Medical Relief", slug: "medical", description: "Critical surgeries, medical bills, and support", image: "🩺" },
  });
  const catEducation = await prisma.category.create({
    data: { name: "Education & Literacy", slug: "education", description: "School fees, books, and scholarship support", image: "📚" },
  });
  const catDisaster = await prisma.category.create({
    data: { name: "Disaster Recovery", slug: "disaster", description: "Rebuilding lives post natural calamities", image: "🌪️" },
  });
  const catFood = await prisma.category.create({
    data: { name: "Hunger & Nutrition", slug: "hunger", description: "Providing hot meals and groceries to those in need", image: "🍲" },
  });

  // 5. Create Subscription Plans
  console.log("Creating Subscription Plans...");
  const planFree = await prisma.subscriptionPlan.create({
    data: {
      name: "Free Plan",
      description: "Basic features for small local NGOs",
      monthlyPrice: 0,
      yearlyPrice: 0,
      features: ["Basic NGO Profile", "1 Active Campaign", "Standard Support"],
    },
  });

  const planPremium = await prisma.subscriptionPlan.create({
    data: {
      name: "Premium Plan",
      description: "For established NGOs seeking high reach",
      monthlyPrice: 999,
      yearlyPrice: 9990,
      features: ["Unlimited Campaigns", "Featured Campaigns Access", "Detailed Analytics Dashboard", "Priority Email Support"],
    },
  });

  const planEnterprise = await prisma.subscriptionPlan.create({
    data: {
      name: "Enterprise Plan",
      description: "Custom capabilities for international NGOs & Corporations",
      monthlyPrice: 4999,
      yearlyPrice: 49990,
      features: ["CSR Campaign Management", "API Integrations", "Dedicated Account Manager", "Custom Report Exports"],
    },
  });

  // 6. Create Users (Admin, NGO, Beneficiary, Donor)
  console.log("Creating Users...");

  // Platform Admin User
  const userAdmin = await prisma.user.create({
    data: {
      email: "admin@donato.com",
      passwordHash,
      name: "Vikram Admin",
      role: "ADMIN",
      status: "VERIFIED",
    },
  });

  // Donors
  const userDonor1 = await prisma.user.create({
    data: {
      email: "donor1@donato.com",
      passwordHash,
      name: "Ananya Sharma",
      role: "DONOR",
      status: "VERIFIED",
      badges: { connect: [{ id: badge1.id }, { id: badge2.id }] },
    },
  });

  const userDonor2 = await prisma.user.create({
    data: {
      email: "donor2@donato.com",
      passwordHash,
      name: "Rajesh Patel",
      role: "DONOR",
      status: "VERIFIED",
      badges: { connect: [{ id: badge1.id }] },
    },
  });

  // NGOs
  const userNgo1 = await prisma.user.create({
    data: { email: "hope@donato.com", passwordHash, name: "Hope Foundation", role: "NGO", status: "VERIFIED" },
  });
  const ngo1 = await prisma.ngo.create({
    data: {
      userId: userNgo1.id,
      registrationNumber: "NGO-12345-HOPE",
      trustScore: 92.5,
      logo: "https://images.unsplash.com/photo-1594708767771-a7502209ff51?w=150",
      banner: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200",
      missionStatement: "Providing healthcare and education to underprivileged children.",
      description: "Hope Foundation is a registered non-profit organization operating since 2012 across multiple states.",
      website: "https://hopefoundation.org",
      address: "102, Green Park Avenue, New Delhi, India",
      status: "VERIFIED",
    },
  });

  const userNgo2 = await prisma.user.create({
    data: { email: "care@donato.com", passwordHash, name: "Care & Share NGO", role: "NGO", status: "VERIFIED" },
  });
  const ngo2 = await prisma.ngo.create({
    data: {
      userId: userNgo2.id,
      registrationNumber: "NGO-67890-CARE",
      trustScore: 84.0,
      logo: "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=150",
      banner: "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1200",
      missionStatement: "Eradicating hunger and food insecurity.",
      description: "Care & Share supplies fresh hot meals daily to low-income clusters and disaster zones.",
      website: "https://careshare.org",
      address: "B-44, Sector 62, Noida, UP, India",
      status: "VERIFIED",
    },
  });

  // Beneficiaries
  const userBen1 = await prisma.user.create({
    data: { email: "ben1@donato.com", passwordHash, name: "Ramesh Kumar", role: "BENEFICIARY", status: "VERIFIED" },
  });
  const ben1 = await prisma.beneficiary.create({
    data: {
      userId: userBen1.id,
      type: "INDIVIDUAL",
      bio: "Ramesh is a university student who needs funding for open-heart surgery.",
      address: "Room 14, Tagore Hostel, Mumbai, India",
      status: "VERIFIED",
      trustScore: 90.0,
    },
  });

  const userBen2 = await prisma.user.create({
    data: { email: "ben2@donato.com", passwordHash, name: "St. Mary's Orphanage", role: "BENEFICIARY", status: "VERIFIED" },
  });
  const ben2 = await prisma.beneficiary.create({
    data: {
      userId: userBen2.id,
      type: "INSTITUTION",
      bio: "An orphanage caring for 45 young girls and boys in Chennai.",
      address: "12, Beach Road, Santhome, Chennai, India",
      status: "VERIFIED",
      trustScore: 88.0,
    },
  });

  // 7. Initialize Wallets for Everyone
  console.log("Initializing Wallets...");
  // Platform Escrow wallet (Admin)
  await prisma.wallet.create({
    data: { ownerId: userAdmin.id, ownerType: "ESCROW", balance: 50000.0, totalReceived: 250000.0, totalTransferred: 200000.0 },
  });
  // Platform Fee wallet (Admin itself or special user - we can map to admin user as PLATFORM ownerType)
  // Let's configure platform admin wallet
  await prisma.wallet.create({
    data: { ownerId: userDonor1.id, ownerType: "USER", balance: 25000.0 },
  });
  await prisma.wallet.create({
    data: { ownerId: userDonor2.id, ownerType: "USER", balance: 15000.0 },
  });
  await prisma.wallet.create({
    data: { ownerId: userNgo1.id, ownerType: "NGO", balance: 120000.0, totalReceived: 120000.0 },
  });
  await prisma.wallet.create({
    data: { ownerId: userNgo2.id, ownerType: "NGO", balance: 45000.0, totalReceived: 45000.0 },
  });
  await prisma.wallet.create({
    data: { ownerId: userBen1.id, ownerType: "BENEFICIARY", balance: 80000.0, totalReceived: 80000.0 },
  });
  await prisma.wallet.create({
    data: { ownerId: userBen2.id, ownerType: "BENEFICIARY", balance: 0.0 },
  });

  // 8. Create Subscriptions
  console.log("Setting up NGO Subscriptions...");
  await prisma.ngoSubscription.create({
    data: {
      ngoId: ngo1.id,
      planId: planPremium.id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      autoRenew: true,
      subscriptionStatus: "ACTIVE",
    },
  });

  // 9. Create Donation Requests (Campaigns)
  console.log("Creating Campaigns...");
  const camp1 = await prisma.donationRequest.create({
    data: {
      title: "Urgent Open-Heart Surgery for Ramesh Kumar",
      description: "Ramesh, a 20-year-old college student, has been diagnosed with a severe congenital heart defect. He needs immediate corrective surgery at Max Hospital, New Delhi. The surgery is estimated to cost ₹5,00,000, which his family cannot afford.",
      categoryId: catMedical.id,
      beneficiaryId: ben1.id,
      ngoId: ngo1.id,
      targetAmount: 500000.0,
      raisedAmount: 180000.0,
      status: "APPROVED",
      images: [
        "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800",
        "https://images.unsplash.com/photo-1538108149393-fdfd812903b8?w=800",
      ],
      proofDocuments: ["medical_report_ramesh.pdf", "income_certificate_ramesh.pdf"],
      location: "New Delhi, India",
    },
  });

  const camp2 = await prisma.donationRequest.create({
    data: {
      title: "Daily Nutrition & Meals for 100 Homeless Children",
      description: "Our mission is to feed at least 100 children living on the streets of Mumbai. We provide freshly prepared nutritious lunch boxes and educational packets daily to foster health and basic learning.",
      categoryId: catFood.id,
      beneficiaryId: ben2.id,
      ngoId: ngo2.id,
      targetAmount: 150000.0,
      raisedAmount: 45000.0,
      status: "APPROVED",
      images: [
        "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800",
      ],
      proofDocuments: ["project_proposal_meals.pdf"],
      location: "Mumbai, India",
    },
  });

  const camp3 = await prisma.donationRequest.create({
    data: {
      title: "Primary School Library Books & Study Kits",
      description: "Help us build a reading room and distribute educational kits containing backpacks, notebooks, pens, and basic science projects to students in rural schools.",
      categoryId: catEducation.id,
      beneficiaryId: ben2.id,
      targetAmount: 80000.0,
      raisedAmount: 0.0,
      status: "PENDING",
      images: [
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800",
      ],
      proofDocuments: ["school_approval_letter.pdf"],
      location: "Bihar, India",
    },
  });

  // 10. Featured Campaigns
  await prisma.featuredCampaign.create({
    data: {
      campaignId: camp1.id,
      tier: "PREMIUM",
      amount: 1000.0,
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  // 11. Corporate Sponsorship
  await prisma.corporateSponsor.create({
    data: {
      companyName: "Tata Consultancy Services (CSR)",
      amount: 50000.0,
      sponsoredCampaignId: camp1.id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      logoUrl: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150",
      taxId: "CSR-TATA-778899",
    },
  });

  // 12. Create Sample Donations & Revenue
  console.log("Logging Sample Donations...");
  const don1 = await prisma.donation.create({
    data: {
      donationRequestId: camp1.id,
      donorId: userDonor1.id,
      amount: 10000.0,
      paymentStatus: "COMPLETED",
      paymentGateway: "STRIPE",
      gatewayPaymentId: "ch_mock_stripe_112233",
      isAnonymous: false,
      trackingStatus: "Donation Received",
      receiptUrl: "https://donato-receipts.s3.amazonaws.com/receipt_101.pdf",
    },
  });

  // Calculate platform fee (2% = 200)
  await prisma.platformRevenue.create({
    data: {
      revenueType: "PLATFORM_FEE",
      amount: 200.0,
      donationId: don1.id,
    },
  });

  // 13. Log Impact Reports
  await prisma.impactReport.create({
    data: {
      donationRequestId: camp1.id,
      title: "Ramesh Enters Hospital for Surgery Preparation",
      description: "Thanks to the support, Ramesh has been admitted to Max Hospital. Pre-operative examinations have begun. Surgery is scheduled for next Monday. Here are initial payments completed.",
      mediaUrls: ["https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800"],
      expenseBreakdown: [
        { item: "Admission fee & Diagnostics", cost: 25000 },
        { item: "Medicines advance", cost: 15000 },
      ],
      impactMetrics: {
        livesImpacted: 1,
        milestoneProgress: 20,
      },
    },
  });

  // 14. Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: userAdmin.id,
      action: "CAMPAIGN_APPROVAL",
      details: `Approved campaign ID ${camp1.id}`,
      ipAddress: "127.0.0.1",
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: userDonor1.id,
      action: "DONATION_MADE",
      details: `Donated ₹10,000 to campaign ID ${camp1.id}`,
      ipAddress: "192.168.1.15",
    },
  });

  console.log("🌱 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seed execution:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
