import React, { useState } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Printer,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserX,
  PieChart,
  Download,
  X,
  Copy,
  Check
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { MemberBill } from '../types';
import { calculateMemberTotal, calculateMemberDue } from '../data';
import { generateMonthlyBillPdf } from '../utils/pdf';

interface ChartsAndSummariesProps {
  members: MemberBill[];
  selectedMonth: string;
  messName?: string;
  showNotification?: (message: string) => void;
}

export default function ChartsAndSummaries({
  members,
  selectedMonth,
  messName = 'Niketon K Mess',
  showNotification
}: ChartsAndSummariesProps) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Calculate dynamic data
  const totalRent = members.reduce((sum, m) => sum + m.rent, 0);
  const totalWifi = members.reduce((sum, m) => sum + m.wifi, 0);
  const totalWater = members.reduce((sum, m) => sum + m.water, 0);
  const totalGas = members.reduce((sum, m) => sum + m.gas, 0);
  const totalMaid = members.reduce((sum, m) => sum + m.maid, 0);
  const totalGrocery = members.reduce((sum, m) => sum + m.groceryTrash, 0);
  const totalOther = members.reduce((sum, m) => sum + m.other, 0);

  const totalExpense =
    totalRent + totalWifi + totalWater + totalGas + totalMaid + totalGrocery + totalOther;

  const totalPaid = members.reduce((sum, m) => sum + m.paid, 0);
  const totalDue = members.reduce((sum, m) => sum + calculateMemberDue(m), 0);

  const paidCount = members.filter((m) => m.status === 'Paid').length;
  const partialCount = members.filter((m) => m.status === 'Partial').length;
  const unpaidCount = members.filter((m) => m.status === 'Unpaid').length;

  const collectionPercent =
    totalExpense > 0 ? Math.round((totalPaid / totalExpense) * 100) : 0;

  // Expense categories configuration (premium colors)
  const categories = [
    { name: 'Rent', value: totalRent, color: '#6366f1' },
    { name: 'Maid', value: totalMaid, color: '#06b6d4' },
    { name: 'Gas', value: totalGas, color: '#f97316' },
    { name: 'Wifi', value: totalWifi, color: '#a855f7' },
    { name: 'Water', value: totalWater, color: '#3b82f6' },
    { name: 'Grocery / Trash', value: totalGrocery, color: '#10b981' },
    { name: 'Other', value: totalOther, color: '#64748b' }
  ];

  // Calculate percentage and format
  const activeCategories = categories
    .filter((cat) => cat.value > 0 || cat.name === 'Other')
    .map((cat) => {
      const percentage = totalExpense > 0 ? (cat.value / totalExpense) * 100 : 0;
      return {
        ...cat,
        percentage
      };
    })
    .sort((a, b) => b.value - a.value);

  // SVG Donut calculation helpers
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  const formatTaka = (amount: number) => {
    return `৳${amount.toLocaleString('en-US')}`;
  };

  const handleExportCSV = () => {
    try {
      const headers = [
        'Member Name', 'Rent', 'Wifi', 'Water', 'Gas', 'Maid', 'Grocery & Trash', 'Other', 'Total Bill', 'Advance', 'Paid', 'Due', 'Status'
      ];
      
      const csvRows = [headers.join(',')];
      
      members.forEach(m => {
        const total = calculateMemberTotal(m);
        const due = calculateMemberDue(m);
        const row = [
          `"${m.name.replace(/"/g, '""')}"`,
          m.rent,
          m.wifi,
          m.water,
          m.gas,
          m.maid,
          m.groceryTrash,
          m.other,
          total,
          m.advance,
          m.paid,
          due,
          m.status
        ];
        csvRows.push(row.join(','));
      });
      
      // Add summary row
      const summaryRow = [
        '"TOTALS"',
        totalRent,
        totalWifi,
        totalWater,
        totalGas,
        totalMaid,
        totalGrocery,
        totalOther,
        totalExpense,
        members.reduce((sum, m) => sum + m.advance, 0),
        totalPaid,
        totalDue,
        `"${collectionPercent}% Paid"`
      ];
      csvRows.push(summaryRow.join(','));

      const csvContent = "\uFEFF" + csvRows.join("\n"); // Add UTF-8 BOM for Excel support
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Mess_Bill_Report_${selectedMonth}_2026.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      if (showNotification) {
        showNotification(`CSV report exported successfully for ${selectedMonth}!`);
      }
    } catch (err) {
      console.error(err);
      if (showNotification) {
        showNotification("Failed to export Excel CSV file.");
      }
    }
  };

  const handleExportPDF = () => {
    try {
      setDownloading('pdf');
      generateMonthlyBillPdf({
        members,
        selectedMonth,
        messName
      });
      if (showNotification) {
        showNotification(`Billing PDF report exported successfully for ${selectedMonth}!`);
      }
    } catch (error) {
      console.error(error);
      if (showNotification) {
        showNotification("PDF generation failed.");
      }
    } finally {
      setDownloading(null);
    }
  };

  const handleCopyTextReport = () => {
    try {
      const title = messName || 'Niketon K Mess';
      let reportText = `=========================================\n`;
      reportText += `       ${title.toUpperCase()} REPORT       \n`;
      reportText += `=========================================\n`;
      reportText += `Statement Period: ${selectedMonth} 2026\n`;
      reportText += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
      reportText += `--- SUMMARY SUMMARY OVERVIEW ---\n`;
      reportText += `Total Expense   : BDT ${totalExpense.toLocaleString()}\n`;
      reportText += `Total Paid      : BDT ${totalPaid.toLocaleString()}\n`;
      reportText += `Total Due       : BDT ${totalDue.toLocaleString()}\n`;
      reportText += `Collection Rate : ${collectionPercent}%\n\n`;
      reportText += `--- BOARDERS LEDGER STATEMENT ---\n`;
      
      members.forEach((m, idx) => {
        const totalBill = calculateMemberTotal(m);
        const due = calculateMemberDue(m);
        reportText += `${idx + 1}. ${m.name}\n`;
        reportText += `   Total Bill: BDT ${totalBill.toLocaleString()} | Paid: BDT ${m.paid.toLocaleString()} | Due: BDT ${due.toLocaleString()} [${m.status.toUpperCase()}]\n`;
      });
      
      reportText += `\n=========================================\n`;
      reportText += `   Generated by Mess Meal Manager Engine\n`;
      reportText += `=========================================\n`;

      navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      if (showNotification) {
        showNotification("Plain text ledger statement copied to clipboard!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAction = (action: string) => {
    if (action === 'print') {
      handleExportPDF();
      return;
    }
    if (action === 'excel') {
      handleExportCSV();
      return;
    }
    if (action === 'pdf') {
      handleExportPDF();
      return;
    }
    if (action === 'report') {
      setIsReportOpen(true);
      return;
    }
  };

  // Bar chart data setup (Jan-Dec)
  const monthsAbbr = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const maxChartVal = Math.max(totalExpense, totalPaid, totalDue, 25000);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
      
      {/* 1. EXPENSE BREAKDOWN */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
            <PieChart className="w-4 h-4 text-indigo-400" />
            <span>Expense Breakdown</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Category wise monthly cost ratio</p>
        </div>

        {/* Donut Chart Visual */}
        <div className="flex flex-col sm:flex-row items-center gap-6 my-6 justify-center">
          <div className="relative w-32 h-32 shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="12"
              />
              {totalExpense > 0 &&
                activeCategories.map((cat, idx) => {
                  const strokeLength = (cat.percentage / 100) * circumference;
                  const strokeOffset = circumference - (accumulatedPercent / 100) * circumference;
                  accumulatedPercent += cat.percentage;
                  return (
                    <circle
                      key={idx}
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="transparent"
                      stroke={cat.color}
                      strokeWidth="12"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeOffset}
                      strokeLinecap="round"
                      className="transition-all duration-500 hover:stroke-[14px] cursor-pointer"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[14px] font-extrabold text-white font-display">
                {formatTaka(totalExpense)}
              </span>
              <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">
                Total
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 w-full space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {activeCategories.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-slate-300 truncate">{cat.name}</span>
                </div>
                <div className="flex items-center gap-1.5 text-right font-semibold text-slate-400 shrink-0">
                  <span>{cat.percentage.toFixed(1)}%</span>
                  <span className="text-slate-500 font-normal">({formatTaka(cat.value)})</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. MONTHLY COLLECTION OVERVIEW */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between col-span-1 xl:col-span-2">
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Monthly Collection Overview
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Target bill vs Collection amount</p>
            </div>
            
            {/* Legend indicators */}
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#6366f1]" />
                <span className="text-slate-400">Total</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-slate-400">Paid</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <span className="text-slate-400">Due</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Bar Chart Visual */}
        <div className="h-44 w-full flex flex-col justify-between mt-5">
          <div className="flex-1 w-full flex items-end gap-1.5 sm:gap-3 px-1 border-b border-slate-800 relative">
            
            {/* Grid Helper Lines */}
            <div className="absolute inset-x-0 top-0 border-t border-slate-800/30 h-0 pointer-events-none" />
            <div className="absolute inset-x-0 top-1/3 border-t border-slate-800/30 h-0 pointer-events-none" />
            <div className="absolute inset-x-0 top-2/3 border-t border-slate-800/30 h-0 pointer-events-none" />

            {monthsAbbr.map((abbr, idx) => {
              const isSelectedMonth = selectedMonth.toLowerCase().startsWith(abbr.toLowerCase());
              
              // Only active month gets actual values from table, rest get slight static placeholder lines to match style
              const totalH = isSelectedMonth ? (totalExpense / maxChartVal) * 100 : 0;
              const paidH = isSelectedMonth ? (totalPaid / maxChartVal) * 100 : 0;
              const dueH = isSelectedMonth ? (totalDue / maxChartVal) * 100 : 0;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <div className="flex items-end gap-0.5 sm:gap-1 h-full w-full justify-center pb-1">
                    {isSelectedMonth ? (
                      <>
                        {/* Target/Total Bar */}
                        <div
                          style={{ height: `${Math.max(totalH, 4)}%` }}
                          className="w-1.5 sm:w-2 bg-[#6366f1] rounded-t-sm relative transition-all duration-500 hover:brightness-110"
                          title={`Total: ${formatTaka(totalExpense)}`}
                        />
                        {/* Paid Bar */}
                        <div
                          style={{ height: `${Math.max(paidH, 4)}%` }}
                          className="w-1.5 sm:w-2 bg-emerald-400 rounded-t-sm relative transition-all duration-500 hover:brightness-110"
                          title={`Paid: ${formatTaka(totalPaid)}`}
                        />
                        {/* Due Bar */}
                        <div
                          style={{ height: `${Math.max(dueH, 4)}%` }}
                          className="w-1.5 sm:w-2 bg-rose-400 rounded-t-sm relative transition-all duration-500 hover:brightness-110"
                          title={`Due: ${formatTaka(totalDue)}`}
                        />
                      </>
                    ) : (
                      <>
                        {/* Elegant empty/static placeholders */}
                        <div className="w-1 bg-slate-800 h-2 rounded-t-xs" />
                        <div className="w-1 bg-slate-800 h-1 rounded-t-xs" />
                        <div className="w-1 bg-slate-800 h-1.5 rounded-t-xs" />
                      </>
                    )}
                  </div>
                  {/* Tooltip for the selected month */}
                  {isSelectedMonth && (
                    <div className="absolute bottom-16 bg-slate-800 text-white text-[9px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg z-10 font-medium">
                      Total: {formatTaka(totalExpense)} | Paid: {formatTaka(totalPaid)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Month labels */}
          <div className="flex justify-between text-[10px] font-semibold text-slate-500 pt-2 px-1">
            {monthsAbbr.map((abbr, idx) => {
              const isSelected = selectedMonth.toLowerCase().startsWith(abbr.toLowerCase());
              return (
                <span
                  key={idx}
                  className={`flex-1 text-center truncate ${
                    isSelected ? 'text-indigo-400 font-bold' : ''
                  }`}
                >
                  {abbr}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. QUICK SUMMARY */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight">Quick Summary</h3>
          <p className="text-xs text-slate-500 mt-0.5">Quick lookup stats overview</p>
        </div>

        <div className="space-y-3.5 my-4">
          <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-900/20 hover:bg-slate-900/40 transition-colors border border-transparent hover:border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <UserCheck className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-300">Paid Members</span>
            </div>
            <span className="text-sm font-bold text-emerald-400">{paidCount}</span>
          </div>

          <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-900/20 hover:bg-slate-900/40 transition-colors border border-transparent hover:border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                <UserMinus className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-300">Partial Paid</span>
            </div>
            <span className="text-sm font-bold text-amber-400">{partialCount}</span>
          </div>

          <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-900/20 hover:bg-slate-900/40 transition-colors border border-transparent hover:border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                <UserX className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-300">Unpaid Members</span>
            </div>
            <span className="text-sm font-bold text-rose-400">{unpaidCount}</span>
          </div>

          <div className="flex items-center justify-between p-1.5 rounded-xl bg-slate-900/20 hover:bg-slate-900/40 transition-colors border border-transparent hover:border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold text-slate-300">Collection Percentage</span>
            </div>
            <span className="text-sm font-bold text-indigo-400">{collectionPercent}%</span>
          </div>
        </div>
      </div>

      {/* 4. ACTIONS */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-white tracking-tight">Actions</h3>
          <p className="text-xs text-slate-500 mt-0.5">Export or download data records</p>
        </div>

        <div className="grid grid-cols-2 gap-2 my-4">
          <button
            onClick={() => handleAction('pdf')}
            disabled={downloading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-rose-500/20 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition-colors text-center group cursor-pointer"
          >
            {downloading === 'pdf' ? (
              <span className="w-4.5 h-4.5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mb-1.5" />
            ) : (
              <FileText className="w-4.5 h-4.5 mb-1.5 text-rose-400 group-hover:scale-110 transition-transform" />
            )}
            <span className="text-[11px] font-bold">Export PDF</span>
          </button>

          <button
            onClick={() => handleAction('excel')}
            disabled={downloading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-emerald-500/20 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors text-center group cursor-pointer"
          >
            {downloading === 'excel' ? (
              <span className="w-4.5 h-4.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-1.5" />
            ) : (
              <FileSpreadsheet className="w-4.5 h-4.5 mb-1.5 text-emerald-400 group-hover:scale-110 transition-transform" />
            )}
            <span className="text-[11px] font-bold">Export Excel</span>
          </button>

          <button
            onClick={() => handleAction('print')}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-indigo-500/20 text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors text-center group cursor-pointer"
          >
            <Printer className="w-4.5 h-4.5 mb-1.5 text-indigo-400 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold">Print</span>
          </button>

          <button
            onClick={() => handleAction('report')}
            disabled={downloading !== null}
            className="flex flex-col items-center justify-center p-3 rounded-xl border border-purple-500/20 text-purple-400 bg-purple-500/10 hover:bg-purple-500/20 transition-colors text-center group cursor-pointer"
          >
            {downloading === 'report' ? (
              <span className="w-4.5 h-4.5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-1.5" />
            ) : (
              <Download className="w-4.5 h-4.5 mb-1.5 text-purple-400 group-hover:scale-110 transition-transform" />
            )}
            <span className="text-[11px] font-bold">View Report</span>
          </button>
        </div>
      </div>

      {/* 5. DETAILED REPORT DIALOG */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
          <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in relative my-8">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-br from-indigo-950 to-slate-900 text-white relative border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg">{messName || 'Niketon K Mess'} Billing Ledger</h3>
                <p className="text-xs text-indigo-400 font-medium mt-0.5">Period: {selectedMonth} 2026</p>
              </div>
              <button
                onClick={() => setIsReportOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
              {/* Ledger Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-medium">
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Total Expense</span>
                  <span className="text-sm font-extrabold text-indigo-400 font-display">{formatTaka(totalExpense)}</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Total Paid</span>
                  <span className="text-sm font-extrabold text-emerald-400 font-display">{formatTaka(totalPaid)}</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Outstanding Due</span>
                  <span className="text-sm font-extrabold text-rose-400 font-display">{formatTaka(totalDue)}</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl text-center">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-1">Collection Rate</span>
                  <span className="text-sm font-extrabold text-indigo-400 font-display">{collectionPercent}%</span>
                </div>
              </div>

              {/* Members breakdown sheet table */}
              <div className="space-y-3 font-medium">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Boarder balance list</h4>
                <div className="overflow-x-auto border border-slate-800 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 text-[10px] font-bold uppercase border-b border-slate-800">
                        <th className="p-3">Boarder Name</th>
                        <th className="p-3 text-right">Total Bill</th>
                        <th className="p-3 text-right">Paid</th>
                        <th className="p-3 text-right">Due</th>
                        <th className="p-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-xs text-white">
                      {members.map(m => {
                        const total = calculateMemberTotal(m);
                        const due = calculateMemberDue(m);
                        return (
                          <tr key={m.id} className="hover:bg-slate-950/20">
                            <td className="p-3 font-semibold text-slate-300">{m.name}</td>
                            <td className="p-3 text-right font-semibold text-slate-400">{formatTaka(total)}</td>
                            <td className="p-3 text-right font-bold text-emerald-400">{formatTaka(m.paid)}</td>
                            <td className="p-3 text-right font-bold text-rose-400">{formatTaka(due)}</td>
                            <td className="p-3 text-center">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                m.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-400' :
                                m.status === 'Partial' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'
                              }`}>
                                {m.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                onClick={handleCopyTextReport}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-300 rounded-xl transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied ledger!' : 'Copy Plain Text'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsReportOpen(false);
                    handleExportPDF();
                  }}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
