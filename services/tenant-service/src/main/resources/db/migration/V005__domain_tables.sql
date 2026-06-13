-- Policy, cession, claims, accounting, workflow component tables

CREATE TABLE policy.policies (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    external_policy_id  VARCHAR(64),
    policy_number       VARCHAR(64) NOT NULL,
    line_type           VARCHAR(16) NOT NULL,
    line_of_business    VARCHAR(64) NOT NULL,
    uw_year             INT NOT NULL,
    insured_name        VARCHAR(256),
    sum_insured         NUMERIC(18,2),
    currency_code       VARCHAR(3) NOT NULL DEFAULT 'AED',
    status              VARCHAR(32) NOT NULL DEFAULT 'active',
    synced_at           TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by          UUID,
    updated_at          TIMESTAMPTZ,
    updated_by          UUID,
    UNIQUE (tenant_id, policy_number)
);

CREATE TABLE policy.policy_risks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    policy_id       UUID NOT NULL REFERENCES policy.policies(id),
    risk_code       VARCHAR(64) NOT NULL,
    description     VARCHAR(512),
    sum_insured     NUMERIC(18,2),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE policy.policy_premiums (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    policy_id       UUID NOT NULL REFERENCES policy.policies(id),
    premium_type    VARCHAR(32) NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    currency_code   VARCHAR(3) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE policy.ri_policy_conditions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    policy_id       UUID NOT NULL REFERENCES policy.policies(id),
    treaty_id       UUID NOT NULL,
    treaty_reference VARCHAR(64),
    workflow_status VARCHAR(32) NOT NULL DEFAULT 'draft',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE cession.cessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    policy_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL,
    cession_type    VARCHAR(32) NOT NULL,
    gross_premium   NUMERIC(18,2),
    ceded_premium   NUMERIC(18,2),
    ceded_pct       NUMERIC(8,4),
    sum_insured     NUMERIC(18,2),
    ceded_sum_insured NUMERIC(18,2),
    status          VARCHAR(32) NOT NULL DEFAULT 'simulated',
    calculation_snapshot JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE cession.cession_details (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    cession_id      UUID NOT NULL REFERENCES cession.cessions(id),
    reinsurer_id    UUID NOT NULL,
    share_pct       NUMERIC(8,4) NOT NULL,
    ceded_premium   NUMERIC(18,2),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE cession.allocations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    cession_id      UUID NOT NULL REFERENCES cession.cessions(id),
    layer_id        UUID,
    allocation_pct  NUMERIC(8,4) NOT NULL,
    amount          NUMERIC(18,2),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE claims.claims (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    external_claim_id VARCHAR(64),
    policy_id       UUID NOT NULL,
    claim_number    VARCHAR(64) NOT NULL,
    incident_date   DATE,
    status          VARCHAR(32) NOT NULL DEFAULT 'open',
    indemnity       NUMERIC(18,2) DEFAULT 0,
    expenses        NUMERIC(18,2) DEFAULT 0,
    total_payable   NUMERIC(18,2) DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, claim_number)
);

CREATE TABLE claims.claim_reserves (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    claim_id        UUID NOT NULL REFERENCES claims.claims(id),
    reserve_type    VARCHAR(32) NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE claims.recoveries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    claim_id        UUID NOT NULL REFERENCES claims.claims(id),
    treaty_id       UUID NOT NULL,
    recovery_amount NUMERIC(18,2) NOT NULL,
    share_pct       NUMERIC(8,4),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE accounting.accounting_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID,
    reinsurer_id    UUID,
    transaction_type VARCHAR(64) NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    currency_code   VARCHAR(3) NOT NULL,
    period_month    INT,
    period_year     INT,
    status          VARCHAR(32) NOT NULL DEFAULT 'pending',
    unique_business_id VARCHAR(128),
    workflow_instance_key VARCHAR(64),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE accounting.invoices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID,
    invoice_number  VARCHAR(64) NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'draft',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    UNIQUE (tenant_id, invoice_number)
);

CREATE TABLE accounting.cash_calls (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    claim_id        UUID NOT NULL,
    treaty_id       UUID NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'draft',
    workflow_instance_key VARCHAR(64),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE accounting.settlements (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    reinsurer_id    UUID NOT NULL,
    amount          NUMERIC(18,2) NOT NULL,
    settlement_date DATE,
    status          VARCHAR(32) NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE TABLE workflow.workflow_instances (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    process_key     VARCHAR(128) NOT NULL,
    business_key    VARCHAR(256) NOT NULL,
    zeebe_instance_key VARCHAR(64),
    entity_type     VARCHAR(64),
    entity_id       UUID,
    status          VARCHAR(32) NOT NULL DEFAULT 'running',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE workflow.approval_tasks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    workflow_instance_id UUID NOT NULL REFERENCES workflow.workflow_instances(id),
    task_key        VARCHAR(128) NOT NULL,
    assignee_role   VARCHAR(64),
    status          VARCHAR(32) NOT NULL DEFAULT 'open',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    completed_at    TIMESTAMPTZ,
    completed_by    UUID
);

CREATE TABLE workflow.approval_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    workflow_instance_id UUID NOT NULL REFERENCES workflow.workflow_instances(id),
    action          VARCHAR(64) NOT NULL,
    actor_id        UUID,
    comment         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);
