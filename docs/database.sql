-- SAC Átomo Database Schema
-- Execute in Supabase SQL Editor

-- Create tenants table
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create feedback_entries table
CREATE TABLE IF NOT EXISTS feedback_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  session_id VARCHAR(255) NOT NULL,
  score_geral INTEGER NOT NULL CHECK (score_geral >= 0 AND score_geral <= 10),
  score_limpeza INTEGER CHECK (score_limpeza IS NULL OR (score_limpeza >= 0 AND score_limpeza <= 10)),
  score_atendimento INTEGER CHECK (score_atendimento IS NULL OR (score_atendimento >= 0 AND score_atendimento <= 10)),
  score_conforto INTEGER CHECK (score_conforto IS NULL OR (score_conforto >= 0 AND score_conforto <= 10)),
  cpf VARCHAR(11),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create unique constraint for CPF + tenant (only when CPF is not null)
CREATE UNIQUE INDEX idx_feedback_cpf_tenant 
ON feedback_entries(tenant_id, cpf) 
WHERE cpf IS NOT NULL AND created_at > now() - INTERVAL '7 days';

-- Create index for session_id lookups
CREATE INDEX idx_feedback_session_tenant 
ON feedback_entries(tenant_id, session_id);

-- Create index for CPF lookups
CREATE INDEX idx_feedback_cpf 
ON feedback_entries(cpf);

-- Create index for date range queries
CREATE INDEX idx_feedback_created_at 
ON feedback_entries(created_at DESC);

-- Create vouchers table
CREATE TABLE IF NOT EXISTS vouchers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  feedback_id UUID NOT NULL REFERENCES feedback_entries(id) ON DELETE CASCADE,
  code VARCHAR(50) NOT NULL UNIQUE,
  cpf VARCHAR(11),
  phone VARCHAR(20),
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create index for voucher lookups
CREATE INDEX idx_voucher_code 
ON vouchers(code);

CREATE INDEX idx_voucher_tenant 
ON vouchers(tenant_id);

CREATE INDEX idx_voucher_used 
ON vouchers(used);

-- Create users table (for admin authentication)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin', -- 'admin_global' or 'admin_tenant'
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_admin_users_email 
ON admin_users(email);

-- Enable Row Level Security
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tenants (public read)
CREATE POLICY "tenants_public_read" ON tenants
  FOR SELECT
  USING (true);

-- RLS Policies for feedback_entries
CREATE POLICY "feedback_entries_insert_public" ON feedback_entries
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "feedback_entries_select_admin" ON feedback_entries
  FOR SELECT
  USING (
    -- Allow if user is admin_global or admin of this tenant
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = current_user
      AND (admin_users.role = 'admin_global' 
        OR admin_users.tenant_id = feedback_entries.tenant_id)
    )
  );

-- RLS Policies for vouchers
CREATE POLICY "vouchers_select_admin" ON vouchers
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = current_user
      AND (admin_users.role = 'admin_global' 
        OR admin_users.tenant_id = vouchers.tenant_id)
    )
  );

CREATE POLICY "vouchers_update_admin" ON vouchers
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.email = current_user
      AND (admin_users.role = 'admin_global' 
        OR admin_users.tenant_id = vouchers.tenant_id)
    )
  );

-- Create function to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feedback_entries_updated_at BEFORE UPDATE ON feedback_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vouchers_updated_at BEFORE UPDATE ON vouchers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample tenant for testing
INSERT INTO tenants (name, slug, active) 
VALUES ('Opium Lounge', 'opium', true)
ON CONFLICT (slug) DO NOTHING;

-- Insert sample admin user (password: admin123 hashed with bcrypt or similar)
-- In production, use proper password hashing!
INSERT INTO admin_users (email, password_hash, role, active)
VALUES ('admin@sac-atomo.test', 'demo-password-hash', 'admin_global', true)
ON CONFLICT (email) DO NOTHING;
