-- Row Level Security for multi-tenant SaaS isolation

CREATE OR REPLACE FUNCTION platform.current_tenant_id() RETURNS UUID AS $$
BEGIN
    RETURN NULLIF(current_setting('app.tenant_id', true), '')::UUID;
EXCEPTION WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- Platform tables with tenant_id
ALTER TABLE platform.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.tenant_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.configuration_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.hook_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON platform.companies
    USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON platform.branches
    USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON platform.tenant_components
    USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON platform.configuration_entries
    USING (tenant_id IS NULL OR tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON platform.hook_registrations
    USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON platform.audit_events
    USING (tenant_id = platform.current_tenant_id());

-- Master data RLS
ALTER TABLE master.lines_of_business ENABLE ROW LEVEL SECURITY;
ALTER TABLE master.cedants ENABLE ROW LEVEL SECURITY;
ALTER TABLE master.reinsurers ENABLE ROW LEVEL SECURITY;
ALTER TABLE master.brokers ENABLE ROW LEVEL SECURITY;
ALTER TABLE master.approved_security ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON master.lines_of_business USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON master.cedants USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON master.reinsurers USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON master.brokers USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON master.approved_security USING (tenant_id = platform.current_tenant_id());

-- Treaty RLS
ALTER TABLE treaty.treaties ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.treaty_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.layers ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.clauses ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE treaty.profit_commission_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON treaty.treaties USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.treaty_years USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.participants USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.layers USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.sections USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.clauses USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.commission_rules USING (tenant_id = platform.current_tenant_id());
CREATE POLICY tenant_isolation ON treaty.profit_commission_rules USING (tenant_id = platform.current_tenant_id());

-- Policy, cession, claims, accounting, workflow RLS (macro for all tenant_id tables)
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN
        SELECT schemaname, tablename FROM pg_tables
        WHERE schemaname IN ('policy', 'cession', 'claims', 'accounting', 'workflow')
    LOOP
        EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', r.schemaname, r.tablename);
        EXECUTE format(
            'CREATE POLICY tenant_isolation ON %I.%I USING (tenant_id = platform.current_tenant_id())',
            r.schemaname, r.tablename
        );
    END LOOP;
END $$;
