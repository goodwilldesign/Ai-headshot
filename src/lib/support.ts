import { supabase } from './supabase';

export interface SupportTicket {
  id: string;
  ticket_number: string;
  user_id: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'waiting_for_user' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigned_to: string | null;
  category: 'technical' | 'billing' | 'feature_request' | 'other';
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
}

export interface SupportMessage {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  is_admin_reply: boolean;
  attachments: string[] | null;
  created_at: string;
}

export interface TicketWithUser extends SupportTicket {
  user_profile?: {
    full_name: string;
    profile_image_url: string | null;
  };
  assigned_admin?: {
    full_name: string;
  };
}

export async function createSupportTicket(
  subject: string,
  description: string,
  category: string,
  priority: string = 'medium'
): Promise<SupportTicket> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User must be authenticated to create support tickets');
    }

    const { data, error } = await supabase
      .from('support_tickets')
      .insert([{
        user_id: user.id,
        subject,
        description,
        category,
        priority,
        status: 'open',
        ticket_number: '',
      }])
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from('support_messages')
      .insert([{
        ticket_id: data.id,
        user_id: user.id,
        message: description,
        is_admin_reply: false,
      }]);

    return data;
  } catch (err) {
    console.error('Create support ticket error:', err);
    throw err;
  }
}

export async function getUserTickets(
  limit: number = 20,
  offset: number = 0
): Promise<SupportTicket[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User must be authenticated');
    }

    const { data, error } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return data || [];
  } catch (err) {
    console.error('Get user tickets error:', err);
    throw err;
  }
}

export async function getAllTickets(
  limit: number = 50,
  offset: number = 0,
  statusFilter?: string,
  priorityFilter?: string
): Promise<{ tickets: TicketWithUser[]; total: number }> {
  try {
    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        user_profile:user_profiles!support_tickets_user_id_fkey(full_name, profile_image_url),
        assigned_admin:user_profiles!support_tickets_assigned_to_fkey(full_name)
      `, { count: 'exact' });

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    if (priorityFilter && priorityFilter !== 'all') {
      query = query.eq('priority', priorityFilter);
    }

    const { data, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      tickets: data || [],
      total: count || 0,
    };
  } catch (err) {
    console.error('Get all tickets error:', err);
    throw err;
  }
}

export async function getTicketDetails(ticketId: string): Promise<TicketWithUser | null> {
  try {
    const { data, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        user_profile:user_profiles!support_tickets_user_id_fkey(full_name, profile_image_url),
        assigned_admin:user_profiles!support_tickets_assigned_to_fkey(full_name)
      `)
      .eq('id', ticketId)
      .maybeSingle();

    if (error) throw error;

    return data;
  } catch (err) {
    console.error('Get ticket details error:', err);
    throw err;
  }
}

export async function getTicketMessages(ticketId: string): Promise<SupportMessage[]> {
  try {
    const { data, error } = await supabase
      .from('support_messages')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return data || [];
  } catch (err) {
    console.error('Get ticket messages error:', err);
    throw err;
  }
}

export async function addTicketMessage(
  ticketId: string,
  message: string,
  isAdminReply: boolean = false
): Promise<SupportMessage> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('User must be authenticated');
    }

    const { data, error } = await supabase
      .from('support_messages')
      .insert([{
        ticket_id: ticketId,
        user_id: user.id,
        message,
        is_admin_reply: isAdminReply,
      }])
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from('support_tickets')
      .update({
        updated_at: new Date().toISOString(),
        status: isAdminReply ? 'waiting_for_user' : 'in_progress',
      })
      .eq('id', ticketId);

    return data;
  } catch (err) {
    console.error('Add ticket message error:', err);
    throw err;
  }
}

export async function updateTicketStatus(
  ticketId: string,
  status: string,
  assignedTo?: string | null
): Promise<void> {
  try {
    const updates: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 'resolved') {
      updates.resolved_at = new Date().toISOString();
    }

    if (status === 'closed') {
      updates.closed_at = new Date().toISOString();
    }

    if (assignedTo !== undefined) {
      updates.assigned_to = assignedTo;
    }

    const { error } = await supabase
      .from('support_tickets')
      .update(updates)
      .eq('id', ticketId);

    if (error) throw error;
  } catch (err) {
    console.error('Update ticket status error:', err);
    throw err;
  }
}

export async function getTicketStats(): Promise<{
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  total: number;
}> {
  try {
    const { count: open } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'open');

    const { count: inProgress } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'in_progress');

    const { count: resolved } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'resolved');

    const { count: closed } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'closed');

    const { count: total } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true });

    return {
      open: open || 0,
      inProgress: inProgress || 0,
      resolved: resolved || 0,
      closed: closed || 0,
      total: total || 0,
    };
  } catch (err) {
    console.error('Get ticket stats error:', err);
    throw err;
  }
}
