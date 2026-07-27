import fs from 'fs';

const storeCode = `
import { supabase } from '@/src/supabaseClient';

export type Lead = {
  id: string;
  phone: string;
  assignedTo: string | null;
  status: 'new' | 'contacted' | 'interested' | 'not_interested' | 'follow_up' | 'not_responsive' | 'converted' | 'converted_approved';
  notes: string;
  customerName?: string;
  customerContact?: string;
  businessType: string;
  serviceRequired: string;
  budget: string;
  timeline: string;
  businessAddress?: string;
  followUpDate?: string;
  createdAt: string;
  updatedAt: string;
};

export type Employee = {
  email: string;
  name: string;
  status: 'Active' | 'Offline';
  employeeId?: string;
  isRegistered?: boolean;
  contactNumber?: string;
  whatsappNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  qualification?: string;
  experience?: string;
  device?: string;
  profilePicture?: string;
  resume?: string;
  address?: string;
  landmark?: string;
};

export type Message = {
  id: string;
  senderId: string; // 'admin' or employee email
  receiverId: string; // 'admin' or employee email
  content: string;
  timestamp: string;
  isRead?: boolean;
};

export type WithdrawalRequest = {
  id: string;
  employeeEmail: string;
  upiId: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  processedAt?: string;
};

export type PortfolioItem = {
  id: string;
  title: string;
  description: string;
  files: { name: string; path: string; size: number }[];
  createdAt: string;
};

class DataStore {
  private notify() {
    window.dispatchEvent(new Event('store_update'));
  }

  async getEmployees(): Promise<Employee[]> {
    const { data } = await supabase.from('employees').select('*');
    if (!data) return [];
    return data.map(d => ({
      ...d,
      employeeId: d.employee_id,
      isRegistered: d.is_registered,
      contactNumber: d.contact_number,
      whatsappNumber: d.whatsapp_number,
      dateOfBirth: d.date_of_birth,
      profilePicture: d.profile_picture
    }));
  }

  async addEmployee(email: string, name?: string) {
    const { data: existing } = await supabase.from('employees').select('id').eq('email', email).single();
    if (!existing) {
      await supabase.from('employees').insert([{ 
        email, 
        name: name || email.split('@')[0], 
        status: 'Active', 
        is_registered: false 
      }]);
      this.notify();
    }
  }

  async updateEmployee(email: string, data: Partial<Employee>) {
    const updateData: any = { ...data };
    if (data.employeeId !== undefined) updateData.employee_id = data.employeeId;
    if (data.isRegistered !== undefined) updateData.is_registered = data.isRegistered;
    if (data.contactNumber !== undefined) updateData.contact_number = data.contactNumber;
    if (data.whatsappNumber !== undefined) updateData.whatsapp_number = data.whatsappNumber;
    if (data.dateOfBirth !== undefined) updateData.date_of_birth = data.dateOfBirth;
    if (data.profilePicture !== undefined) updateData.profile_picture = data.profilePicture;
    
    delete updateData.employeeId;
    delete updateData.isRegistered;
    delete updateData.contactNumber;
    delete updateData.whatsappNumber;
    delete updateData.dateOfBirth;
    delete updateData.profilePicture;
    
    await supabase.from('employees').update(updateData).eq('email', email);
    this.notify();
  }

  async getLeads(): Promise<Lead[]> {
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
    if (!data) return [];
    return data.map(d => ({
      ...d,
      assignedTo: d.assigned_to,
      customerName: d.customer_name,
      customerContact: d.customer_contact,
      businessType: d.business_type,
      serviceRequired: d.service_required,
      businessAddress: d.business_address,
      followUpDate: d.follow_up_date,
      createdAt: d.created_at,
      updatedAt: d.updated_at
    }));
  }

  async addLeads(phones: string[], employeeEmails: string[] = []) {
    let empIndex = 0;
    const newLeads = phones.map(phone => {
      let assignedTo = null;
      if (employeeEmails && employeeEmails.length > 0) {
        assignedTo = employeeEmails[empIndex % employeeEmails.length];
        empIndex++;
      }
      return {
        phone,
        assigned_to: assignedTo,
        status: 'new'
      };
    });
    
    if (newLeads.length > 0) {
      await supabase.from('leads').insert(newLeads);
      this.notify();
    }
  }

  async assignLeads(leadIds: string[], employeeEmails: string[]) {
    if (employeeEmails.length === 0 || leadIds.length === 0) return;
    
    let empIndex = 0;
    for (const id of leadIds) {
       const emp = employeeEmails[empIndex % employeeEmails.length];
       empIndex++;
       await supabase.from('leads').update({ assigned_to: emp }).eq('id', id);
    }
    this.notify();
  }

  async updateLead(leadId: string, updates: Partial<Lead>) {
    const updateData: any = { ...updates };
    if (updates.assignedTo !== undefined) updateData.assigned_to = updates.assignedTo;
    if (updates.customerName !== undefined) updateData.customer_name = updates.customerName;
    if (updates.customerContact !== undefined) updateData.customer_contact = updates.customerContact;
    if (updates.businessType !== undefined) updateData.business_type = updates.businessType;
    if (updates.serviceRequired !== undefined) updateData.service_required = updates.serviceRequired;
    if (updates.businessAddress !== undefined) updateData.business_address = updates.businessAddress;
    if (updates.followUpDate !== undefined) updateData.follow_up_date = updates.followUpDate;
    
    delete updateData.assignedTo;
    delete updateData.customerName;
    delete updateData.customerContact;
    delete updateData.businessType;
    delete updateData.serviceRequired;
    delete updateData.businessAddress;
    delete updateData.followUpDate;
    delete updateData.createdAt;
    delete updateData.updatedAt;

    await supabase.from('leads').update(updateData).eq('id', leadId);
    this.notify();
  }

  async getMessages(): Promise<Message[]> {
    const { data } = await supabase.from('messages').select('*').order('timestamp', { ascending: true });
    if (!data) return [];
    return data.map(d => ({
      ...d,
      senderId: d.sender_id,
      receiverId: d.receiver_id,
      isRead: d.is_read
    }));
  }

  async sendMessage(senderId: string, receiverId: string, content: string) {
    await supabase.from('messages').insert([{
      sender_id: senderId,
      receiver_id: receiverId,
      content,
      is_read: false
    }]);
    this.notify();
  }

  async markMessagesAsRead(receiverId: string, senderId: string) {
    await supabase.from('messages')
      .update({ is_read: true })
      .eq('receiver_id', receiverId)
      .eq('sender_id', senderId)
      .eq('is_read', false);
    this.notify();
  }

  async getWithdrawalRequests(): Promise<WithdrawalRequest[]> {
    const { data } = await supabase.from('withdrawal_requests').select('*').order('requested_at', { ascending: false });
    if (!data) return [];
    return data.map(d => ({
      ...d,
      employeeEmail: d.employee_email,
      upiId: d.upi_id,
      requestedAt: d.requested_at,
      processedAt: d.processed_at
    }));
  }

  async requestWithdrawal(employeeEmail: string, upiId: string, amount: number) {
    await supabase.from('withdrawal_requests').insert([{
      employee_email: employeeEmail,
      upi_id: upiId,
      amount,
      status: 'pending'
    }]);
    this.notify();
  }

  async updateWithdrawalStatus(id: string, status: 'approved' | 'rejected') {
    await supabase.from('withdrawal_requests').update({ 
      status, 
      processed_at: new Date().toISOString() 
    }).eq('id', id);
    this.notify();
  }

  async getPortfolioItems(): Promise<PortfolioItem[]> {
    const { data: items } = await supabase.from('portfolio_items').select('*').order('created_at', { ascending: false });
    const { data: files } = await supabase.from('portfolio_files').select('*');
    
    if (!items) return [];
    
    return items.map(item => {
      const itemFiles = (files || []).filter(f => f.portfolio_item_id === item.id).map(f => ({
        name: f.name,
        path: f.path,
        size: f.size
      }));
      
      return {
        id: item.id,
        title: item.title,
        description: item.description,
        createdAt: item.created_at,
        files: itemFiles
      };
    });
  }

  async addPortfolioItem(item: Omit<PortfolioItem, 'id' | 'createdAt'>) {
    const { data } = await supabase.from('portfolio_items').insert([{
      title: item.title,
      description: item.description
    }]).select('id').single();
    
    if (data && item.files.length > 0) {
      const filesToInsert = item.files.map(f => ({
        portfolio_item_id: data.id,
        name: f.name,
        path: f.path,
        size: f.size
      }));
      await supabase.from('portfolio_files').insert(filesToInsert);
    }
    this.notify();
  }

  async deletePortfolioItem(id: string) {
    await supabase.from('portfolio_items').delete().eq('id', id);
    this.notify();
  }
}

export const store = new DataStore();
`;

fs.writeFileSync('src/lib/store.ts', storeCode);
console.log('Store rewritten to use Supabase async calls.');
