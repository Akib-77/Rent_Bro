import React from 'react';
import {
  Users,
  Wallet,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Coins
} from 'lucide-react';
import { MemberBill } from '../types';
import { calculateMemberTotal, calculateMemberDue } from '../data';

interface OverviewCardsProps {
  members: MemberBill[];
}

export default function OverviewCards({ members }: OverviewCardsProps) {
  // Calculations
  const totalMembers = members.length;
  
  const grandTotal = members.reduce((sum, m) => sum + calculateMemberTotal(m), 0);
  const totalPaid = members.reduce((sum, m) => sum + m.paid, 0);
  const totalDue = members.reduce((sum, m) => sum + calculateMemberDue(m), 0);
  const totalAdvance = members.reduce((sum, m) => sum + m.advance, 0);
  
  const collectionPercentage = grandTotal > 0 ? Math.round((totalPaid / grandTotal) * 100) : 0;

  // Formatting helper
  const formatTaka = (amount: number) => {
    return `৳ ${amount.toLocaleString('en-US')}`;
  };

  const cards = [
    {
      title: 'Total Members',
      value: totalMembers,
      sub: 'Active Members',
      icon: Users,
      bgColor: 'bg-blue-500/10 border-blue-500/20',
      iconColor: 'text-blue-400',
    },
    {
      title: 'Grand Total',
      value: formatTaka(grandTotal),
      sub: 'This Month',
      icon: Wallet,
      bgColor: 'bg-emerald-500/10 border-emerald-500/20',
      iconColor: 'text-emerald-400',
    },
    {
      title: 'Total Paid',
      value: formatTaka(totalPaid),
      sub: 'This Month',
      icon: CheckCircle2,
      bgColor: 'bg-teal-500/10 border-teal-500/20',
      iconColor: 'text-teal-400',
    },
    {
      title: 'Total Due',
      value: formatTaka(totalDue),
      sub: 'This Month',
      icon: AlertCircle,
      bgColor: 'bg-rose-500/10 border-rose-500/20',
      iconColor: 'text-rose-400',
    },
    {
      title: 'Total Advance',
      value: formatTaka(totalAdvance),
      sub: 'This Month',
      icon: Coins,
      bgColor: 'bg-indigo-500/10 border-indigo-500/20',
      iconColor: 'text-indigo-400',
    },
    {
      title: 'Collection',
      value: `${collectionPercentage}%`,
      sub: 'This Month',
      icon: TrendingUp,
      bgColor: 'bg-amber-500/10 border-amber-500/20',
      iconColor: 'text-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 shadow-lg hover:shadow-xl hover:border-slate-700 transition-all duration-300 flex items-center gap-4 group"
          >
            <div className={`p-3 rounded-xl border ${card.bgColor} ${card.iconColor} shrink-0 group-hover:scale-110 transition-transform duration-300`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                {card.title}
              </span>
              <span className="text-lg font-bold text-white font-display block leading-tight mt-0.5 truncate">
                {card.value}
              </span>
              <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                {card.sub}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
