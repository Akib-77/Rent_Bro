export interface MemberBill {
  id: number;
  name: string;
  avatar: string;
  rent: number;
  wifi: number;
  water: number;
  gas: number;
  maid: number;
  groceryTrash: number;
  other: number;
  advance: number;
  paid: number;
  status: 'Paid' | 'Unpaid' | 'Partial';
}

export type TabId =
  | 'Dashboard'
  | 'Members'
  | 'Monthly Bill'
  | 'Payments'
  | 'Expenses'
  | 'Notice Board'
  | 'Reports'
  | 'Settings';

export interface TabItem {
  id: TabId;
  label: string;
  iconName: string;
}

export interface MonthData {
  month: string;
  year: number;
  members: MemberBill[];
  isLocked: boolean;
}
