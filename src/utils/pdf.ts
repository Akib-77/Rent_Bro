import { jsPDF } from 'jspdf';
import { MemberBill } from '../types';
import { calculateMemberTotal, calculateMemberDue } from '../data';

interface GeneratePdfOptions {
  members: MemberBill[];
  selectedMonth: string;
  messName?: string;
  singleMember?: MemberBill | null;
}

// Modern, Minimalist Color Palette (Stripe & Notion Inspired)
const COLOR_PRIMARY_BLUE = [59, 130, 246];   // #3B82F6 Primary Accent
const COLOR_DARK_TEXT = [51, 65, 85];        // #334155 Slate-700 Main Text
const COLOR_SECONDARY_TEXT = [100, 116, 139]; // #64748B Slate-500 Subtext
const COLOR_BORDER = [226, 232, 240];        // #E2E8F0 Soft light border
const COLOR_HEADER_BG = [241, 245, 249];     // #F1F5F9 Soft gray header background
const COLOR_ZEBRA_BG = [248, 250, 252];      // #F8FAFC Very light gray row striping

// Status Badge Pastel Palettes
const COLOR_GREEN_BG = [220, 252, 231];      // #DCFCE7 Light green background
const COLOR_GREEN_TEXT = [21, 128, 61];       // #15803D Deep green text
const COLOR_AMBER_BG = [254, 243, 199];      // #FEF3C7 Light amber background
const COLOR_AMBER_TEXT = [180, 83, 9];       // #B45309 Deep amber text
const COLOR_RED_BG = [254, 226, 226];        // #FEE2E2 Light red background
const COLOR_RED_TEXT = [220, 38, 38];        // #DC2626 Deep red text

// Spacing & Coordinates Definition (optimized to prevent overlaps and fit A4 width)
const COL_NAME = 12;      // left = 10, right = 48 -> text left-aligned at 12
const COL_RENT = 59;      // left = 48, right = 61 -> text right-aligned at 59
const COL_WIFI = 70;      // left = 61, right = 72 -> text right-aligned at 70
const COL_WATER = 81;     // left = 72, right = 83 -> text right-aligned at 81
const COL_MAID = 92;      // left = 83, right = 94 -> text right-aligned at 92
const COL_EXTRA = 107;    // left = 94, right = 109 -> text right-aligned at 107
const COL_GROCERY = 128;  // left = 109, right = 130 -> text right-aligned at 128
const COL_TOTAL = 142;    // left = 130, right = 144 -> text right-aligned at 142
const COL_ADVANCE = 156;  // left = 144, right = 158 -> text right-aligned at 156
const COL_PAID = 169;     // left = 158, right = 171 -> text right-aligned at 169
const COL_DUE = 182;      // left = 171, right = 184 -> text right-aligned at 182
const COL_STATUS = 192;   // left = 184, right = 200 -> text center-aligned at 192

const GRID_BOUNDARIES = [10, 48, 61, 72, 83, 94, 109, 130, 144, 158, 171, 184, 200];

// Draw the header on a page
function drawPageHeader(doc: jsPDF, messName: string, selectedMonth: string) {
  // Top Left Header Logo/Brand
  doc.setTextColor(COLOR_PRIMARY_BLUE[0], COLOR_PRIMARY_BLUE[1], COLOR_PRIMARY_BLUE[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(messName, 12, 18);

  doc.setTextColor(COLOR_SECONDARY_TEXT[0], COLOR_SECONDARY_TEXT[1], COLOR_SECONDARY_TEXT[2]);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Monthly Bills & Payments Statement', 12, 23);

  // Soft Blue Thin separator line across the page
  doc.setDrawColor(191, 219, 254); // #BFDBFE soft accent line
  doc.setLineWidth(0.35);
  doc.line(10, 27, 200, 27);

  // Centered Title: Monthly Bill: {Month Year}
  doc.setTextColor(COLOR_DARK_TEXT[0], COLOR_DARK_TEXT[1], COLOR_DARK_TEXT[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(`Monthly Bill: ${selectedMonth} 2026`, 105, 37, { align: 'center' });

  // Centered Subtitle: Status: Active
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(COLOR_SECONDARY_TEXT[0], COLOR_SECONDARY_TEXT[1], COLOR_SECONDARY_TEXT[2]);
  doc.text('Status: Active', 105, 42, { align: 'center' });

  // Table Headers Box Background (Clean light gray, minimal, Stripe-inspired)
  doc.setFillColor(COLOR_HEADER_BG[0], COLOR_HEADER_BG[1], COLOR_HEADER_BG[2]);
  doc.rect(10, 48, 190, 12, 'F');

  // Draw Header Columns (charcoal gray text, perfectly aligned)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105); // #475569

  doc.text('MEMBER\nNAME', COL_NAME, 52.2);
  doc.text('RENT', COL_RENT, 55.5, { align: 'right' });
  doc.text('WIFI', COL_WIFI, 55.5, { align: 'right' });
  doc.text('WATER', COL_WATER, 55.5, { align: 'right' });
  doc.text('MAID', COL_MAID, 55.5, { align: 'right' });
  doc.text('EXTRA\nBILL', COL_EXTRA, 52.2, { align: 'right' });
  doc.text('GROCERY/\nTRASH', COL_GROCERY, 52.2, { align: 'right' });
  doc.text('TOTAL', COL_TOTAL, 55.5, { align: 'right' });
  doc.text('ADVANCE', COL_ADVANCE, 55.5, { align: 'right' });
  doc.text('PAID', COL_PAID, 55.5, { align: 'right' });
  doc.text('DUE', COL_DUE, 55.5, { align: 'right' });
  doc.text('STATUS', COL_STATUS, 55.5, { align: 'center' });

  // Draw soft table grid borders for headers
  doc.setDrawColor(COLOR_BORDER[0], COLOR_BORDER[1], COLOR_BORDER[2]);
  doc.setLineWidth(0.25);
  GRID_BOUNDARIES.forEach(x => {
    doc.line(x, 48, x, 60);
  });
  doc.line(10, 48, 200, 48);
  doc.line(10, 60, 200, 60);
}

// Draw the footer on a page
function drawPageFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const footerY = 282;
  doc.setDrawColor(COLOR_BORDER[0], COLOR_BORDER[1], COLOR_BORDER[2]);
  doc.setLineWidth(0.25);
  doc.line(10, footerY, 200, footerY);

  doc.setTextColor(COLOR_SECONDARY_TEXT[0], COLOR_SECONDARY_TEXT[1], COLOR_SECONDARY_TEXT[2]);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

  const now = new Date();
  
  // Custom Date Formatting: DD MMM YYYY
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(now.getDate()).padStart(2, '0');
  const monthStr = months[now.getMonth()];
  const year = now.getFullYear();
  const dateFormatted = `${day} ${monthStr} ${year}`;

  // Custom Time Formatting: HH:mm
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeFormatted = `${hours}:${minutes}`;

  // Bottom Left: Generated by Bachelor Mess Tracker
  doc.text('Generated by Bachelor Mess Tracker', 12, footerY + 5);

  // Bottom Right: Generated on info
  doc.text(`Generated on: ${dateFormatted} ${timeFormatted}`, 198, footerY + 5, { align: 'right' });
  doc.text(`Page ${pageNum} of ${totalPages}`, 198, footerY + 9, { align: 'right' });
}

export function generateMonthlyBillPdf({
  members,
  selectedMonth,
  messName = 'Niketon K',
  singleMember = null
}: GeneratePdfOptions): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const targets = singleMember ? [singleMember] : members;

  // Draw Page 1 header
  drawPageHeader(doc, messName, selectedMonth);

  let rowY = 60;
  const pageHeightLimit = 250;
  const rowHeight = 13; // Spacious premium row height (approx 50px)

  targets.forEach((member, index) => {
    // If we exceed the page height limit, add a new page
    if (rowY + rowHeight > pageHeightLimit) {
      doc.addPage();
      drawPageHeader(doc, messName, selectedMonth);
      rowY = 60;
    }

    const currentY = rowY;

    // Alternating zebra row colors with soft slate-50 background
    if (index % 2 === 1) {
      doc.setFillColor(COLOR_ZEBRA_BG[0], COLOR_ZEBRA_BG[1], COLOR_ZEBRA_BG[2]);
      doc.rect(10, currentY, 190, rowHeight, 'F');
    }

    // Split name into two lines if it contains spaces and is long
    const nameParts = member.name.split(' ');
    const line1 = nameParts[0] || '';
    const line2 = nameParts.slice(1).join(' ') || '';

    // Draw Name (bold, Slate-700, left-aligned)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(COLOR_DARK_TEXT[0], COLOR_DARK_TEXT[1], COLOR_DARK_TEXT[2]);
    if (line2 && member.name.length > 12) {
      doc.text(line1, COL_NAME, currentY + 5.2);
      doc.text(line2, COL_NAME, currentY + 8.8);
    } else {
      doc.text(member.name, COL_NAME, currentY + 7.6);
    }

    // Draw numerical values (Right-aligned, exactly 2 decimal places, elegant layout)
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(COLOR_DARK_TEXT[0], COLOR_DARK_TEXT[1], COLOR_DARK_TEXT[2]);

    // Rent
    doc.text(member.rent.toFixed(2), COL_RENT, currentY + 7.6, { align: 'right' });

    // Wifi
    doc.text(member.wifi.toFixed(2), COL_WIFI, currentY + 7.6, { align: 'right' });

    // Water
    doc.text(member.water.toFixed(2), COL_WATER, currentY + 7.6, { align: 'right' });

    // Maid
    doc.text(member.maid.toFixed(2), COL_MAID, currentY + 7.6, { align: 'right' });

    // Extra Bill (gas + other)
    const extraBill = member.gas + member.other;
    doc.text(extraBill.toFixed(2), COL_EXTRA, currentY + 7.6, { align: 'right' });

    // Grocery/Trash
    doc.text(member.groceryTrash.toFixed(2), COL_GROCERY, currentY + 7.6, { align: 'right' });

    // Total (Bold Premium Blue)
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(37, 99, 235); // #2563EB Blue
    doc.text(calculateMemberTotal(member).toFixed(2), COL_TOTAL, currentY + 7.6, { align: 'right' });

    // Advance (Slate-500)
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(COLOR_SECONDARY_TEXT[0], COLOR_SECONDARY_TEXT[1], COLOR_SECONDARY_TEXT[2]);
    doc.text(member.advance.toFixed(2), COL_ADVANCE, currentY + 7.6, { align: 'right' });

    // Paid (Emerald-600)
    doc.setTextColor(22, 163, 74); // #16A34A Green
    doc.text(member.paid.toFixed(2), COL_PAID, currentY + 7.6, { align: 'right' });

    // Due (Red-600 if due, slate-700 if zero)
    const dueAmount = calculateMemberDue(member);
    if (dueAmount > 0) {
      doc.setTextColor(220, 38, 38); // #DC2626 Red
    } else {
      doc.setTextColor(COLOR_DARK_TEXT[0], COLOR_DARK_TEXT[1], COLOR_DARK_TEXT[2]);
    }
    doc.text(dueAmount.toFixed(2), COL_DUE, currentY + 7.6, { align: 'right' });

    // Status Badge - Rounded Rectangle with soft pastel color
    let badgeBg = COLOR_RED_BG;
    let badgeText = COLOR_RED_TEXT;
    if (member.status === 'Paid') {
      badgeBg = COLOR_GREEN_BG;
      badgeText = COLOR_GREEN_TEXT;
    } else if (member.status === 'Partial') {
      badgeBg = COLOR_AMBER_BG;
      badgeText = COLOR_AMBER_TEXT;
    }

    // Draw solid pastel colored badge background (rounded rect)
    doc.setFillColor(badgeBg[0], badgeBg[1], badgeBg[2]);
    // Status cell is width 16mm (from 184 to 200). Centering 14.5mm badge inside.
    doc.roundedRect(184.75, currentY + 3.75, 14.5, 5.5, 1.5, 1.5, 'F');

    // Draw centered text inside badge
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(badgeText[0], badgeText[1], badgeText[2]);
    doc.text(member.status, COL_STATUS, currentY + 7.4, { align: 'center' });

    // Draw soft cell borders (E2E8F0)
    doc.setDrawColor(COLOR_BORDER[0], COLOR_BORDER[1], COLOR_BORDER[2]);
    doc.setLineWidth(0.25);
    GRID_BOUNDARIES.forEach(x => {
      doc.line(x, currentY, x, currentY + rowHeight);
    });
    doc.line(10, currentY + rowHeight, 200, currentY + rowHeight);

    rowY += rowHeight;
  });

  // Check if we need to add a page for Grand Total row
  if (rowY + rowHeight > pageHeightLimit) {
    doc.addPage();
    drawPageHeader(doc, messName, selectedMonth);
    rowY = 60;
  }

  // Draw Grand Total Row
  const grandY = rowY;
  
  // Premium soft background for the Grand Total row (Soft Blue #EFF6FF)
  doc.setFillColor(239, 246, 255);
  doc.rect(10, grandY, 190, rowHeight, 'F');

  // Draw Grand Total label
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(COLOR_DARK_TEXT[0], COLOR_DARK_TEXT[1], COLOR_DARK_TEXT[2]);
  doc.text('Grand\nTotal', COL_NAME, grandY + 5.2);

  const totalRent = targets.reduce((sum, m) => sum + m.rent, 0);
  const totalWifi = targets.reduce((sum, m) => sum + m.wifi, 0);
  const totalWater = targets.reduce((sum, m) => sum + m.water, 0);
  const totalMaid = targets.reduce((sum, m) => sum + m.maid, 0);
  const totalExtra = targets.reduce((sum, m) => sum + (m.gas + m.other), 0);
  const totalGroceryTrash = targets.reduce((sum, m) => sum + m.groceryTrash, 0);
  const totalTotal = targets.reduce((sum, m) => sum + calculateMemberTotal(m), 0);
  const totalAdvance = targets.reduce((sum, m) => sum + m.advance, 0);
  const totalPaid = targets.reduce((sum, m) => sum + m.paid, 0);
  const totalDue = targets.reduce((sum, m) => sum + calculateMemberDue(m), 0);

  doc.setFontSize(7.5);
  doc.setTextColor(COLOR_DARK_TEXT[0], COLOR_DARK_TEXT[1], COLOR_DARK_TEXT[2]);

  doc.text(totalRent.toFixed(2), COL_RENT, grandY + 7.6, { align: 'right' });
  doc.text(totalWifi.toFixed(2), COL_WIFI, grandY + 7.6, { align: 'right' });
  doc.text(totalWater.toFixed(2), COL_WATER, grandY + 7.6, { align: 'right' });
  doc.text(totalMaid.toFixed(2), COL_MAID, grandY + 7.6, { align: 'right' });
  doc.text(totalExtra.toFixed(2), COL_EXTRA, grandY + 7.6, { align: 'right' });
  doc.text(totalGroceryTrash.toFixed(2), COL_GROCERY, grandY + 7.6, { align: 'right' });

  // Total - Bold Blue
  doc.setTextColor(37, 99, 235);
  doc.text(totalTotal.toFixed(2), COL_TOTAL, grandY + 7.6, { align: 'right' });

  // Advance - Bold Slate/Gray
  doc.setTextColor(COLOR_SECONDARY_TEXT[0], COLOR_SECONDARY_TEXT[1], COLOR_SECONDARY_TEXT[2]);
  doc.text(totalAdvance.toFixed(2), COL_ADVANCE, grandY + 7.6, { align: 'right' });

  // Paid - Bold Green
  doc.setTextColor(22, 163, 74);
  doc.text(totalPaid.toFixed(2), COL_PAID, grandY + 7.6, { align: 'right' });

  // Due - Bold Red
  doc.setTextColor(220, 38, 38);
  doc.text(totalDue.toFixed(2), COL_DUE, grandY + 7.6, { align: 'right' });

  // Draw full grid borders for the Grand Total row (with soft gray accent grid lines)
  doc.setDrawColor(COLOR_BORDER[0], COLOR_BORDER[1], COLOR_BORDER[2]);
  doc.setLineWidth(0.25);
  GRID_BOUNDARIES.forEach(x => {
    doc.line(x, grandY, x, grandY + rowHeight);
  });

  // Top thicker border of grand total (elegant separator)
  doc.setDrawColor(191, 219, 254); // #BFDBFE Light Blue border
  doc.setLineWidth(0.35);
  doc.line(10, grandY, 200, grandY);
  
  // Bottom thicker border of grand total
  doc.line(10, grandY + rowHeight, 200, grandY + rowHeight);

  // Add footer to all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawPageFooter(doc, p, totalPages);
  }

  // Save the PDF
  const fileName = `Monthly_Bill_${selectedMonth}_2026.pdf`;
  doc.save(fileName);
}
