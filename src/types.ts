export interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  tenant_id: string;
  role: 'user' | 'admin';
  status: 'active' | 'inactive';
  commission_rate: number;
}

export interface UserUpdatePayload {
  name?: string;
  phone?: string;
}

export interface Referral {
  id: string;
  status: 'pending' | 'converted';
  createdAt: Date;
  convertedAt: Date | null;
  userStatus: 'active' | 'inactive' | null;
}
