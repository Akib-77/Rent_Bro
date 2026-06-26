import React, { useState } from 'react';
import {
  Search,
  Lock,
  Unlock,
  Filter,
  Edit2,
  Eye,
  Home,
  Wifi,
  Droplets,
  Flame,
  User,
  Trash2,
  MoreHorizontal,
  ChevronDown,
  X
} from 'lucide-react';
import { MemberBill } from '../types';
import { calculateMemberTotal, calculateMemberDue } from '../data';

interface BillTableProps {
  members: MemberBill[];
  onEdit: (member: MemberBill) => void;
  onView: (member: MemberBill) => void;
  isLocked: boolean;
  onToggleLock: () => void;
}

export default function BillTable({
  members,
  onEdit,
  onView,
  isLocked,
  onToggleLock
}: BillTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Unpaid' | 'Partial'>('All');
  const [expandedMembers, setExpandedMembers] = useState<Record<number, boolean>>({});
  const [showGrandBreakdown, setShowGrandBreakdown] = useState(false);

  const toggleMemberExpand = (id: number) => {
    setExpandedMembers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter members based on search and status
  const filteredMembers = members.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'All' || m.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Calculate Grand Totals
  const totalRent = members.reduce((sum, m) => sum + m.rent, 0);
  const totalWifi = members.reduce((sum, m) => sum + m.wifi, 0);
  const totalWater = members.reduce((sum, m) => sum + m.water, 0);
  const totalGas = members.reduce((sum, m) => sum + m.gas, 0);
  const totalMaid = members.reduce((sum, m) => sum + m.maid, 0);
  const totalGrocery = members.reduce((sum, m) => sum + m.groceryTrash, 0);
  const totalOther = members.reduce((sum, m) => sum + m.other, 0);
  
  const grandTotalRentWifiEtc = members.reduce((sum, m) => sum + calculateMemberTotal(m), 0);
  const grandTotalAdvance = members.reduce((sum, m) => sum + m.advance, 0);
  const grandTotalPaid = members.reduce((sum, m) => sum + m.paid, 0);
  const grandTotalDue = members.reduce((sum, m) => sum + calculateMemberDue(m), 0);

  const formatNum = (num: number) => {
    if (num === 0) return '-';
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl shadow-xl overflow-hidden">
      {/* Table Filters Panel */}
      <div className="p-4 border-b border-slate-900 flex flex-col md:flex-row items-center gap-4 justify-between bg-slate-950/40">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4.5 h-4.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search member..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-sm font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-slate-900 transition-all text-white placeholder:text-slate-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="p-1 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 rounded-full hover:bg-slate-800 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative min-w-[140px]">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full pl-3.5 pr-8 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-sm font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-slate-900 transition-all text-white appearance-none cursor-pointer"
            >
              <option value="All" className="bg-slate-950 text-white">All Status</option>
              <option value="Paid" className="bg-slate-950 text-white">Paid</option>
              <option value="Unpaid" className="bg-slate-950 text-white">Unpaid</option>
              <option value="Partial" className="bg-slate-950 text-white">Partial</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Lock Month & Reset Filter buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
          <button
            onClick={onToggleLock}
            className={`flex items-center gap-2 px-4.5 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
              isLocked
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20'
            }`}
          >
            {isLocked ? (
              <>
                <Lock className="w-4 h-4 text-rose-400" />
                <span>Unlock Month</span>
              </>
            ) : (
              <>
                <Unlock className="w-4 h-4 text-indigo-400" />
                <span>Lock Month</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
            }}
            className="flex items-center gap-2 px-4.5 py-2 rounded-xl text-sm font-semibold border border-slate-800 text-slate-300 bg-slate-900/40 hover:bg-slate-900 hover:text-white transition-colors cursor-pointer"
          >
            <Filter className="w-4 h-4 text-slate-400" />
            <span>Filter</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Main Desktop-Only Table */}
      <div className="hidden md:block overflow-x-auto w-full">
        <table className="w-full text-left border-collapse min-w-[1200px]">
          <thead>
            <tr className="bg-slate-950 text-slate-200 border-b border-slate-800">
              <th className="py-3 px-3.5 text-center text-xs font-bold w-12">#</th>
              <th className="py-3 px-4 text-xs font-bold min-w-[180px]">Member Name</th>
              
              {/* Utilities Column Headers with colorful icons */}
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <Home className="w-3.5 h-3.5 text-amber-400 fill-amber-400/10" />
                  <span>Rent</span>
                </div>
              </th>
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <Wifi className="w-3.5 h-3.5 text-sky-400" />
                  <span>Wifi</span>
                </div>
              </th>
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400/10" />
                  <span>Water</span>
                </div>
              </th>
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <Flame className="w-3.5 h-3.5 text-red-400 fill-red-400/10" />
                  <span>Gas</span>
                </div>
              </th>
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <User className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Maid</span>
                </div>
              </th>
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <Trash2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Grocery / Trash</span>
                </div>
              </th>
              <th className="py-3 px-3 text-xs font-bold">
                <div className="flex items-center gap-1.5 justify-center">
                  <MoreHorizontal className="w-3.5 h-3.5 text-slate-400" />
                  <span>Other</span>
                </div>
              </th>

              {/* Summary columns */}
              <th className="py-3 px-4 text-xs font-bold text-center">Total</th>
              <th className="py-3 px-4 text-xs font-bold text-center">Advance</th>
              <th className="py-3 px-4 text-xs font-bold text-center">Paid</th>
              <th className="py-3 px-4 text-xs font-bold text-center">Due</th>
              <th className="py-3 px-4 text-xs font-bold text-center">Status</th>
              <th className="py-3 px-4 text-xs font-bold text-center">Action</th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-800 bg-slate-900/10">
            {filteredMembers.length === 0 ? (
              <tr>
                <td colSpan={15} className="text-center py-12 text-slate-500 font-medium text-sm">
                  No members found matching the filters.
                </td>
              </tr>
            ) : (
              filteredMembers.map((member, index) => {
                const total = calculateMemberTotal(member);
                const due = calculateMemberDue(member);
                
                return (
                  <tr
                    key={member.id}
                    className="hover:bg-slate-900/40 transition-colors group"
                  >
                    {/* Index */}
                    <td className="py-3 px-3.5 text-center text-xs font-semibold text-slate-500">
                      {index + 1}
                    </td>

                    {/* Member Profile */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-800 group-hover:scale-105 transition-transform shrink-0"
                        />
                        <span className="font-semibold text-slate-200 text-sm truncate">
                          {member.name}
                        </span>
                      </div>
                    </td>

                    {/* Numeric utility values */}
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.rent)}
                    </td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.wifi)}
                    </td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.water)}
                    </td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.gas)}
                    </td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.maid)}
                    </td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.groceryTrash)}
                    </td>
                    <td className="py-3 px-3 text-center text-sm font-medium text-slate-300">
                      {formatNum(member.other)}
                    </td>

                    {/* Calculated Columns */}
                    <td className="py-3 px-4 text-center text-sm font-bold text-indigo-400 bg-indigo-500/5">
                      {formatNum(total)}
                    </td>
                    <td className="py-3 px-4 text-center text-sm font-semibold text-sky-400">
                      {formatNum(member.advance)}
                    </td>
                    <td className="py-3 px-4 text-center text-sm font-bold text-emerald-400 bg-emerald-500/5">
                      {formatNum(member.paid)}
                    </td>
                    <td className="py-3 px-4 text-center text-sm font-bold text-rose-400 bg-rose-500/5">
                      {formatNum(due)}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center px-2.5 py-1 text-xs font-bold rounded-full border ${
                          member.status === 'Paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : member.status === 'Partial'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onEdit(member)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isLocked
                              ? 'border-slate-800 text-slate-600 cursor-not-allowed bg-transparent'
                              : 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5 hover:bg-indigo-600 hover:text-white hover:border-indigo-600'
                          }`}
                          title={isLocked ? 'Month is locked' : 'Edit Bill'}
                          disabled={isLocked}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onView(member)}
                          className="p-1.5 rounded-lg border border-slate-800 text-slate-300 bg-slate-900/60 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                          title="View Bill Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}

            {/* GRAND TOTALS ROW */}
            <tr className="bg-slate-950/60 font-bold border-t border-slate-800">
              <td className="py-4 px-3.5 text-center text-xs text-slate-500 uppercase">
                -
              </td>
              <td className="py-4 px-4 text-sm text-indigo-400 font-bold uppercase tracking-wider">
                Grand Total
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalRent)}
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalWifi)}
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalWater)}
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalGas)}
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalMaid)}
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalGrocery)}
              </td>
              <td className="py-4 px-3 text-center text-sm text-slate-200 font-extrabold">
                {formatNum(totalOther)}
              </td>
              
              {/* Sum totals */}
              <td className="py-4 px-4 text-center text-sm text-indigo-400 bg-indigo-500/10 font-extrabold">
                {formatNum(grandTotalRentWifiEtc)}
              </td>
              <td className="py-4 px-4 text-center text-sm text-sky-400 font-extrabold">
                {formatNum(grandTotalAdvance)}
              </td>
              <td className="py-4 px-4 text-center text-sm text-emerald-400 bg-emerald-500/10 font-extrabold">
                {formatNum(grandTotalPaid)}
              </td>
              <td className="py-4 px-4 text-center text-sm text-rose-400 bg-rose-500/10 font-extrabold">
                {formatNum(grandTotalDue)}
              </td>
              <td className="py-4 px-4 text-center text-sm text-slate-500 font-extrabold">-</td>
              <td className="py-4 px-4 text-center text-sm text-slate-500 font-extrabold">-</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Main Mobile-Only Stacked Cards View */}
      <div className="block md:hidden p-4 space-y-4">
        {filteredMembers.length === 0 ? (
          <div className="text-center py-12 text-slate-500 font-medium text-sm bg-slate-950/20 rounded-2xl border border-slate-800/40">
            No members found matching the filters.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMembers.map((member, index) => {
              const total = calculateMemberTotal(member);
              const due = calculateMemberDue(member);
              const isExpanded = expandedMembers[member.id];
              return (
                <div
                  key={member.id}
                  className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-lg transition-all duration-200 active:scale-[0.99] hover:border-slate-700"
                >
                  {/* Header Info */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-800"
                        />
                        <span className="absolute -top-1 -left-1 w-5 h-5 bg-slate-950/80 text-slate-400 border border-slate-800/60 text-[9px] font-bold rounded-full flex items-center justify-center">
                          {index + 1}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-100 text-sm truncate">{member.name}</h4>
                        <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase mt-0.5">ID: 00{member.id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center justify-center px-2.5 py-0.5 text-[10px] font-extrabold rounded-full border ${
                          member.status === 'Paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : member.status === 'Partial'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {member.status}
                      </span>
                    </div>
                  </div>

                  {/* Grid Metrics */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-850/60 text-center">
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Total Bill</span>
                      <span className="text-sm font-extrabold text-indigo-400 font-display mt-0.5 block">৳{total.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Paid</span>
                      <span className="text-sm font-extrabold text-emerald-400 font-display mt-0.5 block">৳{member.paid.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Due</span>
                      <span className={`text-sm font-extrabold font-display mt-0.5 block ${due > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>৳{due.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Collapsible itemized bill details */}
                  {isExpanded && (
                    <div className="space-y-2 pt-3 border-t border-slate-850/60 text-xs animate-fade-in">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><Home className="w-3.5 h-3.5 text-amber-400" /> Rent Fee</span>
                        <span className="font-bold text-slate-200">৳{member.rent.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5 text-sky-400" /> Wifi / Internet</span>
                        <span className="font-bold text-slate-200">৳{member.wifi.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><Droplets className="w-3.5 h-3.5 text-cyan-400" /> Water Supply</span>
                        <span className="font-bold text-slate-200">৳{member.water.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-red-400" /> Gas / Fuel</span>
                        <span className="font-bold text-slate-200">৳{member.gas.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-yellow-400" /> Maid Service</span>
                        <span className="font-bold text-slate-200">৳{member.maid.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><Trash2 className="w-3.5 h-3.5 text-emerald-400" /> Grocery / Trash</span>
                        <span className="font-bold text-slate-200">৳{member.groceryTrash.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1.5"><MoreHorizontal className="w-3.5 h-3.5 text-slate-500" /> Other Expenses</span>
                        <span className="font-bold text-slate-200">৳{member.other.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400 pt-2 border-t border-slate-850/40">
                        <span className="font-semibold text-sky-400">Advance Paid</span>
                        <span className="font-bold text-sky-400">৳{member.advance.toLocaleString()}</span>
                      </div>
                    </div>
                  )}

                  {/* Action Footer for card */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      onClick={() => toggleMemberExpand(member.id)}
                      className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-all py-1.5 px-3 rounded-xl bg-slate-950/20 border border-slate-850/50 cursor-pointer"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{isExpanded ? 'Hide Details' : 'Show Details'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onView(member)}
                        className="p-2.5 rounded-xl border border-slate-800 text-slate-300 bg-slate-950/40 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                        title="View Invoice"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(member)}
                        disabled={isLocked}
                        className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                          isLocked
                            ? 'border-slate-850 text-slate-600 cursor-not-allowed bg-transparent'
                            : 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5 hover:bg-indigo-600 hover:text-white hover:border-indigo-600'
                        }`}
                        title={isLocked ? 'Month is locked' : 'Edit Bill'}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Grand Summary Responsive Invoice card */}
        <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900/60 border border-indigo-500/20 rounded-2xl p-4 mt-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display font-bold text-slate-200 text-sm">Month Grand Summary</h4>
              <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider mt-0.5">Aggregated Totals</p>
            </div>
            <button
              onClick={() => setShowGrandBreakdown(!showGrandBreakdown)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-indigo-500/20 text-[10px] font-bold text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 transition-colors cursor-pointer"
            >
              <span>{showGrandBreakdown ? 'Hide Breakdown' : 'Show Breakdown'}</span>
              <ChevronDown className={`w-3 h-3 transform transition-transform duration-200 ${showGrandBreakdown ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-850 text-center">
              <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Grand Total Bill</span>
              <span className="text-base font-extrabold text-indigo-400 font-display mt-0.5 block">৳{grandTotalRentWifiEtc.toLocaleString()}</span>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-850 text-center">
              <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Total Paid Collection</span>
              <span className="text-base font-extrabold text-emerald-400 font-display mt-0.5 block">৳{grandTotalPaid.toLocaleString()}</span>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-850 text-center">
              <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Total Outstanding Due</span>
              <span className="text-base font-extrabold text-rose-400 font-display mt-0.5 block">৳{grandTotalDue.toLocaleString()}</span>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-850 text-center">
              <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Total Advance Collected</span>
              <span className="text-base font-extrabold text-sky-400 font-display mt-0.5 block">৳{grandTotalAdvance.toLocaleString()}</span>
            </div>
          </div>

          {showGrandBreakdown && (
            <div className="space-y-2 pt-3 border-t border-indigo-500/10 text-xs animate-fade-in">
              <div className="flex items-center justify-between text-slate-400">
                <span>Rent Fees (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalRent.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Wifi Fees (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalWifi.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Water Supply (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalWater.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Gas / Fuel (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalGas.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Maid Services (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalMaid.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Grocery / Trash (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalGrocery.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Other Expenses (Sum)</span>
                <span className="font-bold text-slate-200">৳{totalOther.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
