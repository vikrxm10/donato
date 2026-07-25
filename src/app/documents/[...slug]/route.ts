import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const { slug } = resolvedParams;
    const filename = slug[slug.length - 1] || "document.pdf";
    const docType = slug[0] || "receipts";

    let title = "DONATO TRANSACTION RECEIPT";
    let detailLines = [
      "Platform: DONATO.org",
      "Date: June 22, 2026",
      "Status: VERIFIED & CLEARED",
      "Escrow Status: Held/Released in secure ledger",
    ];

    if (filename.includes("tax_80g")) {
      title = "80G TAX EXEMPTION CERTIFICATE";
      detailLines.push("Tax Exemption Clause: Section 80G of IT Act, 1961");
      detailLines.push("Approved Trust Registration: NGO-12345-HOPE");
      detailLines.push("Eligible Deduction: 50% matching allowance");
    } else if (filename.includes("invoice")) {
      title = "DONATO SAAS BILLING INVOICE";
      detailLines.push("Service: NGO Premium SaaS Tier");
      detailLines.push("Billed Amount: INR 999.00");
    }

    // Generate a clean text-based mock PDF payload
    const content = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length 500 >>
stream
BT
/F1 20 Tf
50 750 Td
(${title}) Tj
/F1 12 Tf
0 -40 Td
(-------------------------------------------------------) Tj
${detailLines.map((line) => `0 -25 Td (${line}) Tj`).join("\n")}
0 -30 Td
(Thank you for supporting transparency in giving.) Tj
0 -15 Td
(DONATO - Make Every Donation Count.) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000222 00000 n 
0000000290 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
800
%%EOF`;

    const response = new Response(content, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });

    return response;
  } catch (error: any) {
    console.error("Document downloader error:", error);
    return NextResponse.json({ error: "Failed to download document" }, { status: 500 });
  }
}
