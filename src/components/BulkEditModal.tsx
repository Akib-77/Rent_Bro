import React, { useState, useEffect } from 'react';
import { X, Save, Sparkles, AlertCircle, RefreshCw, Check } from 'lucide-react';
import { MemberBill } from '../types';

interface BulkEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: MemberBill[];
  onSave: (updatedMembers: MemberBill[]) => void;
}

export default function BulkEditModal({
  isOpen,
  onClose,
  members,
  onSave
}: BulkEditModalProps) {
  // Local state copy of members to edit
  const [localMembers, setLocalMembers] = useState<MemberBill[]>([]);

  // Column auto-fill tool states
  const [fillField, setFillField] = useState<keyof Omit<MemberBill, 'id' | 'name' | 'avatar' | 'status'>>('wifi');
  const [fillValue, setFillValue] = useState<number | ''>('');

  useEffect(() => {
    if (isOpen) {
      // Deep copy to prevent mutating parent state directly before saving
      setLocalMembers(JSON.parse(JSON.stringify(members)));
    }
  }, [isOpen, members]);

  if (!isOpen) return null;

  // Handler for individual cell changes
  const handleCellChange = (memberId: number, field: keyof MemberBill, value: any) => {
    setLocalMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;

        const updated = { ...m, [field]: value };

        // Automatically update the payment status if Paid or Advance is modified
        if (field === 'paid' || field === 'advance' || field === 'rent' || field === 'wifi' || field === 'water' || field === 'gas' || field === 'maid' || field === 'groceryTrash' || field === 'other') {
          const total =
            Number(updated.rent) +
            Number(updated.wifi) +
            Number(updated.water) +
            Number(updated.gas) +
            Number(updated.maid) +
            Number(updated.groceryTrash) +
            Number(updated.other);

          const totalPaidAndAdvance = Number(updated.paid) + Number(updated.advance);

          if (totalPaidAndAdvance === 0) {
            updated.status = 'Unpaid';
          } else if (totalPaidAndAdvance >= total) {
            updated.status = 'Paid';
          } else {
            updated.status = 'Partial';
          }
        }

        return updated;
      })
    );
  };

  // Handler for column-fill tool
  const handleApplyFill = () => {
    if (fillValue === '') return;
    const valueNum = Number(fillValue);
    
    setLocalMembers((prev) =>
      prev.map((m) => {
        const updated = { ...m, [fillField]: valueNum };

        // Recalculate status
        const total =
          Number(updated.rent) +
          Number(updated.wifi) +
          Number(updated.water) +
          Number(updated.gas) +
          Number(updated.maid) +
          Number(updated.groceryTrash) +
          Number(updated.other);

        const totalPaidAndAdvance = Number(updated.paid) + Number(updated.advance);

        if (totalPaidAndAdvance === 0) {
          updated.status = 'Unpaid';
        } else if (totalPaidAndAdvance >= total) {
          updated.status = 'Paid';
        } else {
          updated.status = 'Partial';
        }

        return updated;
      })
    );
  };

  // Prepopulate standard defaults
  const handleResetToStandardMessDefaults = () => {
    if (window.confirm('Reset this editing batch to Niketon standard defaults (Rent: 3000, Wifi: 150, Water: 100, Gas: 200, Maid: 400, Grocery: 50)?')) {
      setLocalMembers((prev) =>
        prev.map((m) => {
          const updated = {
            ...m,
            rent: 3000,
            wifi: 150,
            water: 100,
            gas: 200,
            maid: 400,
            groceryTrash: 50,
            other: 0
          };

          // Re-evaluate status
          const total = 3000 + 150 + 100 + 200 + 400 + 50;
          const totalPaidAndAdvance = Number(updated.paid) + Number(updated.advance);

          if (totalPaidAndAdvance === 0) {
            updated.status = 'Unpaid';
          } else if (totalPaidAndAdvance >= total) {
            updated.status = 'Paid';
          } else {
            updated.status = 'Partial';
          }

          return updated;
        })
      );
    }
  };

  const handleSave = () => {
    onSave(localMembers);
  };

  const fieldLabels: Record<string, string> = {
    rent: 'Rent Fee',
    wifi: 'Wifi / Net',
    water: 'Water Fee',
    gas: 'Gas / Fuel',
    maid: 'Maid Service',
    groceryTrash: 'Grocery / Trash',
    other: 'Other Costs',
    advance: 'Advance Paid',
    paid: 'Amount Paid'
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-7xl overflow-hidden my-4 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-black text-white text-lg">Bulk Edit Spreadsheet</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Update billing sheets for all members simultaneously. Status is auto-recalculated live.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Workspace */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Top Quick Tools: Column Fill Utility */}
          <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Column Fill Assistant
              </span>
              <p className="text-[11px] text-slate-500 font-medium">
                Instantly write a value into a specific utility bill column for all members.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={fillField}
                onChange={(e) => setFillField(e.target.value as any)}
                className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-200 cursor-pointer focus:outline-hidden focus:border-indigo-500"
              >
                {Object.keys(fieldLabels).map((f) => (
                  <option key={f} value={f} className="bg-slate-900">
                    {fieldLabels[f]}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="0"
                placeholder="Enter amount (৳)"
                value={fillValue}
                onChange={(e) => setFillValue(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-36 px-3.5 py-1.5 bg-slate-900 border border-slate-850 rounded-xl text-xs font-semibold text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500"
              />

              <button
                type="button"
                onClick={handleApplyFill}
                disabled={fillValue === ''}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
              >
                Apply to All
              </button>

              <div className="w-px h-6 bg-slate-800 hidden md:block" />

              <button
                type="button"
                onClick={handleResetToStandardMessDefaults}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-300 rounded-xl transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Reset Standard Mess Defaults</span>
              </button>
            </div>
          </div>

          {/* Spreadsheet Scrollable View Grid */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/20">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1300px]">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[10px] font-bold tracking-wider uppercase">
                    <th className="py-3 px-4">Member Info</th>
                    <th className="py-3 px-3 w-[100px] text-center">Rent Fee (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Wifi (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Water (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Gas (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Maid (৳)</th>
                    <th className="py-3 px-3 w-[110px] text-center">Grocery/Trash (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Other (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Advance (৳)</th>
                    <th className="py-3 px-3 w-[100px] text-center">Paid (৳)</th>
                    <th className="py-3 px-3 w-[110px] text-center">Status</th>
                    <th className="py-3 px-4 text-right">Sum Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {localMembers.map((member) => {
                    const total =
                      Number(member.rent) +
                      Number(member.wifi) +
                      Number(member.water) +
                      Number(member.gas) +
                      Number(member.maid) +
                      Number(member.groceryTrash) +
                      Number(member.other);

                    return (
                      <tr key={member.id} className="hover:bg-slate-900/40 transition-colors">
                        {/* Member Details */}
                        <td className="py-2.5 px-4 min-w-[180px]">
                          <div className="flex items-center gap-3">
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-8 h-8 rounded-full object-cover border border-slate-800"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-slate-200 text-xs truncate block">{member.name}</span>
                              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wide">ID: {member.id}</span>
                            </div>
                          </div>
                        </td>

                        {/* Rent */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.rent}
                            onChange={(e) => handleCellChange(member.id, 'rent', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Wifi */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.wifi}
                            onChange={(e) => handleCellChange(member.id, 'wifi', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Water */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.water}
                            onChange={(e) => handleCellChange(member.id, 'water', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Gas */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.gas}
                            onChange={(e) => handleCellChange(member.id, 'gas', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Maid */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.maid}
                            onChange={(e) => handleCellChange(member.id, 'maid', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Grocery Trash */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.groceryTrash}
                            onChange={(e) => handleCellChange(member.id, 'groceryTrash', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Other */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.other}
                            onChange={(e) => handleCellChange(member.id, 'other', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Advance */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.advance}
                            onChange={(e) => handleCellChange(member.id, 'advance', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Paid */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            value={member.paid}
                            onChange={(e) => handleCellChange(member.id, 'paid', Number(e.target.value))}
                            className="w-full text-center py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                          />
                        </td>

                        {/* Status */}
                        <td className="py-2.5 px-2 text-center">
                          <select
                            value={member.status}
                            onChange={(e) => handleCellChange(member.id, 'status', e.target.value)}
                            className={`w-full px-2 py-1.5 rounded-lg text-[11px] font-bold border ${
                              member.status === 'Paid'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : member.status === 'Partial'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}
                          >
                            <option value="Unpaid" className="bg-slate-950 text-white">Unpaid</option>
                            <option value="Partial" className="bg-slate-950 text-white">Partial</option>
                            <option value="Paid" className="bg-slate-950 text-white">Paid</option>
                          </select>
                        </td>

                        {/* Sum Total */}
                        <td className="py-2.5 px-4 text-right font-bold text-indigo-400 font-display text-xs">
                          ৳{total.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-slate-500 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-slate-400" />
            <span>Total bill amounts recalculate dynamically as you make edits.</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-800 text-slate-300 bg-slate-900/40 hover:bg-slate-900 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 shadow-md shadow-indigo-500/10 hover:shadow-lg transition-all cursor-pointer"
            >
              <Save className="w-4.5 h-4.5" />
              <span>Save Bulk Changes ({localMembers.length})</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
