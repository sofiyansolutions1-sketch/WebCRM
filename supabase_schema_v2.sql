-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. EMPLOYEES (Profiles) TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'Active',
    employee_id TEXT,
    is_registered BOOLEAN DEFAULT false,
    contact_number TEXT,
    whatsapp_number TEXT,
    date_of_birth TEXT,
    gender TEXT,
    qualification TEXT,
    experience TEXT,
    device TEXT,
    profile_picture TEXT,
    resume TEXT,
    address TEXT,
    landmark TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- 2. LEADS (Contacts & Categories) TABLE
-- ==========================================
-- This table stores all contact data and categorizes them by status 
-- (new, interested, converted, follow_up, not_responsive, etc.)
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone TEXT NOT NULL,
    assigned_to TEXT REFERENCES employees(email) ON DELETE SET NULL,
    status TEXT DEFAULT 'new',
    notes TEXT,
    customer_name TEXT,
    customer_contact TEXT,
    business_type TEXT,
    service_required TEXT,
    budget TEXT,
    timeline TEXT,
    business_address TEXT,
    follow_up_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for fast filtering by status (new contacts, converted, interested, etc.)
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON leads(assigned_to);

-- ==========================================
-- 3. MESSAGES (Chat Feature) TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL, 
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_participants ON messages(sender_id, receiver_id);

-- ==========================================
-- 4. WITHDRAWAL REQUESTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS withdrawal_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_email TEXT REFERENCES employees(email) ON DELETE CASCADE,
    upi_id TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    status TEXT DEFAULT 'pending',
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- ==========================================
-- 5. TARGETS TABLE
-- ==========================================
-- Track target leads or goals for employees
CREATE TABLE IF NOT EXISTS targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_email TEXT REFERENCES employees(email) ON DELETE CASCADE,
    target_leads INT DEFAULT 10,
    target_month DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);


-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE withdrawal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE targets ENABLE ROW LEVEL SECURITY;

-- Note: For a production app, these should be locked down. 
-- For development, we allow authenticated users to perform operations.
CREATE POLICY "Allow authenticated access to employees" ON employees FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access to leads" ON leads FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access to messages" ON messages FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access to withdrawal_requests" ON withdrawal_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access to targets" ON targets FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Allow anon access for easier testing during development (optional)
CREATE POLICY "Allow anon access to employees" ON employees FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon access to leads" ON leads FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon access to messages" ON messages FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon access to withdrawal_requests" ON withdrawal_requests FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon access to targets" ON targets FOR ALL TO anon USING (true) WITH CHECK (true);

