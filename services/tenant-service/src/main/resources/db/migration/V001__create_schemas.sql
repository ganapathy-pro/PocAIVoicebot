-- APEX FS-AI: Create domain schemas (component-based bounded contexts)
CREATE SCHEMA IF NOT EXISTS platform;
CREATE SCHEMA IF NOT EXISTS master;
CREATE SCHEMA IF NOT EXISTS treaty;
CREATE SCHEMA IF NOT EXISTS policy;
CREATE SCHEMA IF NOT EXISTS cession;
CREATE SCHEMA IF NOT EXISTS claims;
CREATE SCHEMA IF NOT EXISTS accounting;
CREATE SCHEMA IF NOT EXISTS workflow;

COMMENT ON SCHEMA platform IS 'apex.tenant — tenants, companies, component registry, configuration';
COMMENT ON SCHEMA master IS 'apex.master-data — reinsurer, broker, cedant, LOB';
COMMENT ON SCHEMA treaty IS 'apex.treaty — treaty management (SAP FS-RI)';
COMMENT ON SCHEMA policy IS 'apex.policy-integration — policy mirror';
COMMENT ON SCHEMA cession IS 'apex.cession — automatic cession';
COMMENT ON SCHEMA claims IS 'apex.claims — recoveries, cash calls';
COMMENT ON SCHEMA accounting IS 'apex.accounting — RI accounting';
COMMENT ON SCHEMA workflow IS 'apex.workflow — Camunda process registry';
