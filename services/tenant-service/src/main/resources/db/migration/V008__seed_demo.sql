-- Demo seed: ADNIC tenant, company, components, master data, demo treaty
-- Fixed UUIDs for reproducible dev/UAT

INSERT INTO platform.tenants (id, slug, name, tier, status)
VALUES ('11111111-1111-1111-1111-111111111111', 'adnic', 'ADNIC Reinsurance Outward', 'enterprise', 'active');

INSERT INTO platform.companies (id, tenant_id, code, name, country_code, currency_code, is_default)
VALUES ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111',
        'ADNIC', 'Abu Dhabi National Insurance Co.', 'ARE', 'AED', true);

INSERT INTO platform.branches (id, tenant_id, company_id, code, name)
VALUES ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222', 'HQ', 'Abu Dhabi Headquarters');

INSERT INTO platform.components (id, version, name, component_type, manifest) VALUES
('apex.tenant', '10.1.0', 'Tenant & Platform', 'BUSINESS', '{"schemas":["platform"]}'),
('apex.master-data', '10.1.0', 'Master Data', 'BUSINESS', '{"schemas":["master"]}'),
('apex.treaty', '10.1.0', 'Treaty Management', 'BUSINESS', '{"schemas":["treaty"]}'),
('apex.cession', '10.1.0', 'Automatic Cession', 'BUSINESS', '{"schemas":["cession"]}'),
('apex.claims', '10.1.0', 'Claim Recoveries', 'BUSINESS', '{"schemas":["claims"]}'),
('apex.accounting', '10.1.0', 'RI Accounting', 'BUSINESS', '{"schemas":["accounting"]}'),
('apex.workflow', '10.1.0', 'Workflow Orchestration', 'TECHNICAL', '{"schemas":["workflow"]}');

INSERT INTO platform.tenant_components (tenant_id, component_id, enabled)
SELECT '11111111-1111-1111-1111-111111111111', id, true FROM platform.components;

INSERT INTO platform.configuration_entries (tenant_id, component_id, config_key, value_json, scope)
VALUES
('11111111-1111-1111-1111-111111111111', 'apex.treaty', 'treaty.reference.pattern',
 '"ADNIC/{TYPE}/{LOB}/{YEAR}"'::JSONB, 'TENANT'),
('11111111-1111-1111-1111-111111111111', 'apex.treaty', 'treaty.activation.requires-checker',
 'true'::JSONB, 'TENANT');

INSERT INTO master.currencies (code, name) VALUES ('AED', 'UAE Dirham'), ('USD', 'US Dollar');
INSERT INTO master.countries (code, name) VALUES ('ARE', 'United Arab Emirates'), ('DEU', 'Germany');

INSERT INTO master.reinsurers (id, tenant_id, code, name, country_code, rating, partner_type) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'MUNRE', 'Munich Re', 'DEU', 'AA', 'reinsurer'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'SWISSRE', 'Swiss Re', 'CHE', 'AA-', 'reinsurer');

INSERT INTO master.brokers (id, tenant_id, code, name, contact_email) VALUES
('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111', 'AON', 'Aon Reinsurance Solutions', 'dubai@aon.com');

INSERT INTO master.lines_of_business (id, tenant_id, code, name, line_type) VALUES
('dddddddd-dddd-dddd-dddd-dddddddddddd', '11111111-1111-1111-1111-111111111111', 'MOTOR', 'Motor', 'non-life');

INSERT INTO treaty.treaties (id, tenant_id, reference, name, uw_year, contract_type, line_of_business,
    valid_from, valid_to, currency_code, aux_status, estimated_premium)
VALUES (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    '11111111-1111-1111-1111-111111111111',
    'ADNIC/QS/MOTOR/2025',
    'Motor Quota Share 2025',
    2025, 'PR', 'Motor',
    '2025-01-01', '2025-12-31', 'AED', 'activated_final', 48500000.00
);

INSERT INTO treaty.participants (tenant_id, treaty_id, reinsurer_id, broker_id, share_pct, is_leader) VALUES
('11111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 60.0000, true),
('11111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 40.0000, false);

INSERT INTO treaty.commission_rules (tenant_id, treaty_id, rule_type, rate_pct) VALUES
('11111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'fixed', 32.5000);
