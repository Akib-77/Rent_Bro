import { MemberBill, MonthData } from './types';

export const INITIAL_MEMBERS: MemberBill[] = [
  {
    id: 1,
    name: 'Akib Hossain',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80',
    rent: 3333,
    wifi: 113,
    water: 100,
    gas: 200,
    maid: 400,
    groceryTrash: 50,
    other: 0,
    advance: 0,
    paid: 0,
    status: 'Unpaid'
  },
  {
    id: 2,
    name: 'Abdul Ahad',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=120&h=120&q=80',
    rent: 3000,
    wifi: 150,
    water: 100,
    gas: 200,
    maid: 400,
    groceryTrash: 50,
    other: 0,
    advance: 0,
    paid: 0,
    status: 'Unpaid'
  },
  {
    id: 3,
    name: 'Hridoy',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&h=120&q=80',
    rent: 3000,
    wifi: 150,
    water: 100,
    gas: 200,
    maid: 400,
    groceryTrash: 50,
    other: 0,
    advance: 0,
    paid: 0,
    status: 'Unpaid'
  },
  {
    id: 4,
    name: 'Rakibul Rahat',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    rent: 3000,
    wifi: 150,
    water: 100,
    gas: 200,
    maid: 400,
    groceryTrash: 50,
    other: 0,
    advance: 0,
    paid: 0,
    status: 'Unpaid'
  },
  {
    id: 5,
    name: 'Ratul Khandakar',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
    rent: 3000,
    wifi: 150,
    water: 100,
    gas: 200,
    maid: 400,
    groceryTrash: 50,
    other: 0,
    advance: 0,
    paid: 0,
    status: 'Unpaid'
  },
  {
    id: 6,
    name: 'Talha',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&h=120&q=80',
    rent: 3000,
    wifi: 150,
    water: 100,
    gas: 200,
    maid: 400,
    groceryTrash: 50,
    other: 0,
    advance: 0,
    paid: 0,
    status: 'Unpaid'
  }
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const YEARS = [2024, 2025, 2026, 2027, 2028];

export const calculateMemberTotal = (member: MemberBill): number => {
  return (
    member.rent +
    member.wifi +
    member.water +
    member.gas +
    member.maid +
    member.groceryTrash +
    member.other
  );
};

export const calculateMemberDue = (member: MemberBill): number => {
  const total = calculateMemberTotal(member);
  const totalDue = total - member.advance - member.paid;
  return totalDue < 0 ? 0 : totalDue;
};
