import PDFDocument from "pdfkit";

// Shared helpers — keep the documents editorial: hairline rules, mono figures.
const INK = "#18181b";
const MUTE = "#52525b";
const RULE = "#d4d4d8";
const BRAND = "#1d4ed8";

function money(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function lbs(n) {
  return Number(n).toLocaleString("en-US") + " lb";
}

function rule(doc, y) {
  doc.moveTo(54, y).lineTo(541, y).lineWidth(0.75).strokeColor(RULE).stroke();
}

function header(doc, kicker) {
  doc.fillColor(BRAND).fontSize(9).font("Helvetica-Bold").text("CLEARLOOP", 54, 50, { characterSpacing: 2 });
  doc.fillColor(MUTE).fontSize(8).font("Helvetica").text(kicker, 54, 64, { characterSpacing: 1.5 });
  rule(doc, 84);
  doc.moveDown(2);
}

export function buildContractPdf(res, { contract, user }) {
  const doc = new PDFDocument({ size: "LETTER", margin: 54 });
  doc.pipe(res);
  header(doc, "CERTIFIED PCR RESIN SUPPLY CONTRACT");

  doc.fillColor(INK).font("Helvetica-Bold").fontSize(22).text("Annual supply contract", 54, 100);
  doc.fillColor(MUTE).font("Helvetica").fontSize(10)
    .text(`Between ClearLoop and ${user?.company || "Supplier"}`, 54, 130);

  let y = 165;
  const rows = [
    ["Supplier", user?.company || "—"],
    ["Contact", `${user?.name || ""} · ${user?.email || ""}`],
    ["Resin grade", `${contract.grade?.name || ""} (${contract.grade?.code || ""})`],
    ["Volume tranche", contract.tier?.name || "—"],
    ["Annual committed volume", lbs(contract.annualVolumeLb)],
    ["Locked price", `${money(contract.lockedPricePerLb)} / lb`],
    ["Term", `${contract.termMonths} months`],
    ["Start date", new Date(contract.startDate).toLocaleDateString("en-US")],
    ["Status", contract.status],
    ["Contract ID", contract.id],
  ];
  for (const [k, v] of rows) {
    rule(doc, y - 6);
    doc.fillColor(MUTE).font("Helvetica").fontSize(9).text(k.toUpperCase(), 54, y, { characterSpacing: 1 });
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(11).text(String(v), 240, y - 2, { width: 300 });
    y += 30;
  }
  rule(doc, y - 6);

  y += 24;
  doc.fillColor(MUTE).font("Helvetica").fontSize(9)
    .text("Take-or-pay: supplier commits to the annual volume above at the locked price for the full term. All resin is certified post-consumer recycled content. ClearLoop does not transact spot sales — pricing is fixed for the term.", 54, y, { width: 487, lineGap: 3 });

  doc.fillColor(MUTE).fontSize(8).text(`Generated ${new Date().toLocaleString("en-US")} · This is an indicative contract document.`, 54, 720);
  doc.end();
}

export function buildBusinessCasePdf(res, { scenario, user }) {
  const doc = new PDFDocument({ size: "LETTER", margin: 54 });
  doc.pipe(res);
  header(doc, "COST-DELTA BUSINESS CASE");

  doc.fillColor(INK).font("Helvetica-Bold").fontSize(22).text(scenario.name, 54, 100, { width: 487 });
  doc.fillColor(MUTE).font("Helvetica").fontSize(10).text(user?.company || "", 54, 132);

  let y = 165;
  const virginAnnual = Number(scenario.annualVolumeLb) * Number(scenario.virginSpotPerLb);
  const clearloopAnnual = Number(scenario.annualVolumeLb) * Number(scenario.clearloopPerLb);
  const rows = [
    ["Annual volume", lbs(scenario.annualVolumeLb)],
    ["SKU count", String(scenario.skuCount)],
    ["Resin grade", scenario.gradeCode],
    ["Virgin spot price", `${money(scenario.virginSpotPerLb)} / lb`],
    ["ClearLoop fixed price", `${money(scenario.clearloopPerLb)} / lb`],
    ["Virgin annual cost", money(virginAnnual)],
    ["ClearLoop annual cost", money(clearloopAnnual)],
  ];
  for (const [k, v] of rows) {
    rule(doc, y - 6);
    doc.fillColor(MUTE).font("Helvetica").fontSize(9).text(k.toUpperCase(), 54, y, { characterSpacing: 1 });
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(11).text(String(v), 300, y - 2, { width: 240 });
    y += 30;
  }
  rule(doc, y - 6);
  y += 16;

  // Balance line — the savings.
  doc.rect(54, y, 487, 56).fillColor("#eff4ff").fill();
  doc.fillColor(MUTE).font("Helvetica").fontSize(9).text("PROJECTED ANNUAL SAVINGS", 70, y + 12, { characterSpacing: 1 });
  doc.fillColor(BRAND).font("Helvetica-Bold").fontSize(22).text(money(scenario.annualSavings), 70, y + 24);
  doc.fillColor(MUTE).font("Helvetica").fontSize(9).text("PER-SKU MARGIN IMPACT", 340, y + 12, { characterSpacing: 1 });
  doc.fillColor(INK).font("Helvetica-Bold").fontSize(16).text(money(scenario.perSkuMarginImpact), 340, y + 26);

  doc.fillColor(MUTE).fontSize(8).text(`Generated ${new Date().toLocaleString("en-US")} · Figures indicative, based on entered inputs.`, 54, 720);
  doc.end();
}

export function buildCompliancePdf(res, { doc: record, user }) {
  const doc = new PDFDocument({ size: "LETTER", margin: 54 });
  doc.pipe(res);
  header(doc, `${record.retailer.toUpperCase()} SUPPLIER COMPLIANCE PACKET`);

  doc.fillColor(INK).font("Helvetica-Bold").fontSize(22).text(record.title, 54, 100, { width: 487 });

  let y = 150;
  const rows = [
    ["Retailer", record.retailer.toUpperCase()],
    ["Supplier", user?.company || "—"],
    ["Certification number", record.certNumber],
    ["Status", record.status],
    ["Recycled content", "Certified post-consumer recycled (PCR)"],
    ["Document ID", record.id],
    ["Issued", new Date(record.createdAt).toLocaleDateString("en-US")],
  ];
  for (const [k, v] of rows) {
    rule(doc, y - 6);
    doc.fillColor(MUTE).font("Helvetica").fontSize(9).text(k.toUpperCase(), 54, y, { characterSpacing: 1 });
    doc.fillColor(INK).font("Helvetica-Bold").fontSize(11).text(String(v), 240, y - 2, { width: 300 });
    y += 30;
  }
  rule(doc, y - 6);

  // Monospace certification stamp.
  y += 30;
  doc.rect(54, y, 280, 64).lineWidth(1).strokeColor(BRAND).stroke();
  doc.fillColor(BRAND).font("Courier-Bold").fontSize(10).text("CERTIFIED PCR", 70, y + 14, { characterSpacing: 2 });
  doc.fillColor(INK).font("Courier").fontSize(9).text(record.certNumber, 70, y + 34);

  doc.fillColor(MUTE).fontSize(8).text(`Generated ${new Date().toLocaleString("en-US")} · Formatted for ${record.retailer} supplier portal submission.`, 54, 720);
  doc.end();
}