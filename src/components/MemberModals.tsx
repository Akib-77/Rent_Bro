import React, { useState, useEffect } from 'react';
import { X, Save, Plus, FileText, UserPlus, Info, Receipt, Printer, Download } from 'lucide-react';
import { MemberBill } from '../types';
import { calculateMemberTotal, calculateMemberDue } from '../data';
import { generateMonthlyBillPdf } from '../utils/pdf';

interface MemberModalsProps {
  editMember: MemberBill | null;
  viewMember: MemberBill | null;
  isAddingMember: boolean;
  onClose: () => void;
  onSaveEdit: (updatedMember: MemberBill) => void;
  onSaveAdd: (newMember: Omit<MemberBill, 'id'>) => void;
  messName?: string;
  showNotification?: (message: string) => void;
  selectedMonth?: string;
}

export default function MemberModals({
  editMember,
  viewMember,
  isAddingMember,
  onClose,
  onSaveEdit,
  onSaveAdd,
  messName,
  showNotification,
  selectedMonth = 'July'
}: MemberModalsProps) {
  
  // State for Add/Edit
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [rent, setRent] = useState(0);
  const [wifi, setWifi] = useState(0);
  const [water, setWater] = useState(0);
  const [gas, setGas] = useState(0);
  const [maid, setMaid] = useState(0);
  const [groceryTrash, setGroceryTrash] = useState(0);
  const [other, setOther] = useState(0);
  const [advance, setAdvance] = useState(0);
  const [paid, setPaid] = useState(0);
  const [status, setStatus] = useState<'Paid' | 'Unpaid' | 'Partial'>('Unpaid');

  // Pre-fill fields when editMember changes
  useEffect(() => {
    if (editMember) {
      setName(editMember.name);
      setAvatar(editMember.avatar);
      setRent(editMember.rent);
      setWifi(editMember.wifi);
      setWater(editMember.water);
      setGas(editMember.gas);
      setMaid(editMember.maid);
      setGroceryTrash(editMember.groceryTrash);
      setOther(editMember.other);
      setAdvance(editMember.advance);
      setPaid(editMember.paid);
      setStatus(editMember.status);
    } else {
      // Clear out for new member addition
      setName('');
      setAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80');
      setRent(3000);
      setWifi(150);
      setWater(100);
      setGas(200);
      setMaid(400);
      setGroceryTrash(50);
      setOther(0);
      setAdvance(0);
      setPaid(0);
      setStatus('Unpaid');
    }
  }, [editMember, isAddingMember]);

  // Live Calculations
  const calculatedTotal = rent + wifi + water + gas + maid + groceryTrash + other;
  const calculatedDue = Math.max(calculatedTotal - advance - paid, 0);

  // Auto-status suggestion helper
  const handleAutoStatus = (paidVal: number, advanceVal: number) => {
    setPaid(paidVal);
    setAdvance(advanceVal);
    const total = rent + wifi + water + gas + maid + groceryTrash + other;
    const totalPaidAndAdvance = paidVal + advanceVal;

    if (totalPaidAndAdvance === 0) {
      setStatus('Unpaid');
    } else if (totalPaidAndAdvance >= total) {
      setStatus('Paid');
    } else {
      setStatus('Partial');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter a member name');
      return;
    }

    if (editMember) {
      onSaveEdit({
        ...editMember,
        name,
        avatar,
        rent,
        wifi,
        water,
        gas,
        maid,
        groceryTrash,
        other,
        advance,
        paid,
        status
      });
    } else if (isAddingMember) {
      onSaveAdd({
        name,
        avatar,
        rent,
        wifi,
        water,
        gas,
        maid,
        groceryTrash,
        other,
        advance,
        paid,
        status
      });
    }
  };

  // Custom avatar suggestions
  const avatarChoices = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80',
    'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=120&h=120&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&h=120&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
    'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&h=120&q=80'
  ];

  if (!editMember && !viewMember && !isAddingMember) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fade-in select-none">
      
      {/* 1. EDIT / ADD MODAL */}
      {(editMember || isAddingMember) && (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden my-8">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${editMember ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                {editMember ? <Save className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-display font-bold text-white text-lg">
                  {editMember ? `Edit Bill: ${editMember.name}` : 'Add New Member'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editMember ? 'Modify utility rates and payment details' : 'Create new member profile and configure bills'}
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

          <form onSubmit={handleSubmit}>
            {/* Scrollable Form Body */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Profile Details */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Member Information
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Akib Hossain"
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Choose Avatar Profile
                    </label>
                    <div className="flex items-center gap-2">
                      {avatarChoices.map((url, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setAvatar(url)}
                          className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                            avatar === url ? 'border-indigo-500 scale-110 shadow-lg' : 'border-slate-800 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={url} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Utility Bills Inputs */}
              <div className="space-y-4 pt-2 border-t border-slate-800/80">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Utility Bills Configuration (৳)
                </h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Rent Fee
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={rent || ''}
                      onChange={(e) => setRent(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Wifi / Internet
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={wifi || ''}
                      onChange={(e) => setWifi(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Water supply
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={water || ''}
                      onChange={(e) => setWater(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Gas / Fuel
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={gas || ''}
                      onChange={(e) => setGas(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Maid Service
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={maid || ''}
                      onChange={(e) => setMaid(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Grocery / Trash
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={groceryTrash || ''}
                      onChange={(e) => setGroceryTrash(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Other Expenses
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={other || ''}
                      onChange={(e) => setOther(Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Payments & Status */}
              <div className="space-y-4 pt-2 border-t border-slate-800/80">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Payments & Status
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Advance Paid
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={advance || ''}
                      onChange={(e) => handleAutoStatus(paid, Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Amount Paid
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={paid || ''}
                      onChange={(e) => handleAutoStatus(Number(e.target.value), advance)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Status Badge
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:outline-hidden focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                      <option value="Unpaid" className="bg-slate-950 text-white">Unpaid</option>
                      <option value="Partial" className="bg-slate-950 text-white">Partial</option>
                      <option value="Paid" className="bg-slate-950 text-white">Paid</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Dynamic Live Calculations Banner */}
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-between text-indigo-200 font-semibold text-sm">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Calculated Bill Breakdown Summary:</span>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <div>
                    <span className="text-[10px] text-indigo-400 uppercase font-bold block">Grand Total</span>
                    <span className="font-bold text-white font-display">৳{calculatedTotal.toLocaleString('en-US')}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-indigo-400 uppercase font-bold block">Remaining Due</span>
                    <span className={`font-bold font-display ${calculatedDue > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      ৳{calculatedDue.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-800 text-slate-300 bg-slate-900/40 hover:bg-slate-900 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 shadow-md shadow-indigo-500/10 hover:shadow-lg transition-all cursor-pointer"
              >
                {editMember ? (
                  <>
                    <Save className="w-4.5 h-4.5" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4.5 h-4.5" />
                    <span>Add Member</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. VIEW MEMBER DETAILS SHEET */}
      {viewMember && (
        <div id="printable-invoice" className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-md overflow-hidden animate-fade-in relative">
          
          {/* Header Banner */}
          <div className="p-6 bg-gradient-to-br from-indigo-950 to-slate-900 text-white relative border-b border-slate-800">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center mt-2">
              <img
                src={viewMember.avatar}
                alt={viewMember.name}
                className="w-20 h-20 rounded-full border-4 border-slate-800 shadow-lg object-cover"
              />
              <h3 className="font-display font-bold text-xl mt-3">{viewMember.name}</h3>
              <p className="text-xs text-indigo-400 font-medium mt-0.5">{messName || 'Niketon K Mess'} Statement</p>
              
              <div className="mt-4">
                <span
                  className={`inline-flex items-center justify-center px-4 py-1 text-xs font-extrabold rounded-full border ${
                    viewMember.status === 'Paid'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-400/40'
                      : viewMember.status === 'Partial'
                      ? 'bg-amber-500/20 text-amber-400 border-amber-400/40'
                      : 'bg-rose-500/20 text-rose-400 border-rose-400/40'
                  }`}
                >
                  {viewMember.status}
                </span>
              </div>
            </div>
          </div>

          {/* Invoice Body */}
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
              <Receipt className="w-4 h-4 text-indigo-400" />
              <span>Bill item breakdown</span>
            </div>

            <div className="space-y-2.5 divide-y divide-slate-800/80">
              <div className="flex items-center justify-between text-sm pt-1">
                <span className="text-slate-400 font-semibold">Rent Fee</span>
                <span className="text-white font-bold font-display">৳{viewMember.rent.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2.5">
                <span className="text-slate-400 font-semibold">Wifi / Internet</span>
                <span className="text-white font-bold font-display">৳{viewMember.wifi.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2.5">
                <span className="text-slate-400 font-semibold">Water supply</span>
                <span className="text-white font-bold font-display">৳{viewMember.water.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2.5">
                <span className="text-slate-400 font-semibold">Gas / Fuel</span>
                <span className="text-white font-bold font-display">৳{viewMember.gas.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2.5">
                <span className="text-slate-400 font-semibold">Maid Service</span>
                <span className="text-white font-bold font-display">৳{viewMember.maid.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2.5">
                <span className="text-slate-400 font-semibold">Grocery / Trash</span>
                <span className="text-white font-bold font-display">৳{viewMember.groceryTrash.toLocaleString('en-US')}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-2.5">
                <span className="text-slate-400 font-semibold">Other Expenses</span>
                <span className="text-white font-bold font-display">৳{viewMember.other.toLocaleString('en-US')}</span>
              </div>
            </div>

            {/* Total Section */}
            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300 font-bold">Grand Total Bill</span>
                <span className="text-indigo-400 font-extrabold font-display text-base">
                  ৳{calculateMemberTotal(viewMember).toLocaleString('en-US')}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-semibold">Advance Paid</span>
                <span className="text-sky-400 font-bold font-display">
                  ৳{viewMember.advance.toLocaleString('en-US')}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-semibold">Amount Paid</span>
                <span className="text-emerald-400 font-bold font-display">
                  ৳{viewMember.paid.toLocaleString('en-US')}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <span className="text-rose-400 font-extrabold">Total Due</span>
                <span className="text-rose-400 font-extrabold font-display">
                  ৳{calculateMemberDue(viewMember).toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex gap-2.5">
            <button
              onClick={() => {
                if (showNotification) {
                  showNotification(`Invoice emailed successfully to ${viewMember.name}!`);
                } else {
                  alert(`Invoice emailed successfully to ${viewMember.name}!`);
                }
              }}
              className="flex-1 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-semibold text-indigo-400 transition-colors cursor-pointer"
            >
              Email Invoice
            </button>
            <button
              onClick={() => {
                generateMonthlyBillPdf({
                  members: [viewMember],
                  selectedMonth,
                  messName,
                  singleMember: viewMember
                });
                if (showNotification) {
                  showNotification(`Successfully downloaded ${viewMember.name}'s billing PDF statement!`);
                }
              }}
              className="flex items-center justify-center gap-1.5 flex-1 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
