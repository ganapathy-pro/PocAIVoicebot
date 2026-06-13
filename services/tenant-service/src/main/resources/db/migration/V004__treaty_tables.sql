-- Treaty component (SAP FS-RI treaty management)

CREATE TABLE treaty.treaties (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL,
    reference           VARCHAR(64) NOT NULL,
    name                VARCHAR(256) NOT NULL,
    uw_year             INT NOT NULL,
    contract_type       VARCHAR(8) NOT NULL,
    line_of_business    VARCHAR(64) NOT NULL,
    valid_from          DATE NOT NULL,
    valid_to            DATE NOT NULL,
    currency_code       VARCHAR(3) NOT NULL DEFAULT 'AED',
    xol_covering_type   VARCHAR(32),
    aux_status          VARCHAR(32) NOT NULL DEFAULT 'not_valid',
    workflow_instance_key VARCHAR(64),
    estimated_premium   NUMERIC(18,2),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by          UUID,
    updated_at          TIMESTAMPTZ,
    updated_by          UUID,
    UNIQUE (tenant_id, reference)
);

CREATE TABLE treaty.treaty_years (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    uw_year         INT NOT NULL,
    status          VARCHAR(32) NOT NULL DEFAULT 'open',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    UNIQUE (tenant_id, treaty_id, uw_year)
);

CREATE TABLE treaty.participants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    reinsurer_id    UUID NOT NULL,
    broker_id       UUID,
    share_pct       NUMERIC(8,4) NOT NULL,
    is_leader       BOOLEAN NOT NULL DEFAULT false,
    signed_off      BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE treaty.layers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    layer_no        INT NOT NULL,
    attachment      NUMERIC(18,2),
    layer_limit     NUMERIC(18,2),
    gnepi           NUMERIC(18,2),
    prem_rate       NUMERIC(8,4),
    mnd_pct         NUMERIC(8,4),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, treaty_id, layer_no)
);

CREATE TABLE treaty.sections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    section_code    VARCHAR(32) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    UNIQUE (tenant_id, treaty_id, section_code)
);

CREATE TABLE treaty.clauses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    layer_id        UUID REFERENCES treaty.layers(id),
    clause_code     VARCHAR(64) NOT NULL,
    terms           JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE treaty.commission_rules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    rule_type       VARCHAR(32) NOT NULL,
    rate_pct        NUMERIC(8,4) NOT NULL,
    sliding_scale   JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE treaty.profit_commission_rules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    treaty_id       UUID NOT NULL REFERENCES treaty.treaties(id),
    loss_ratio_from NUMERIC(8,4) NOT NULL,
    loss_ratio_to   NUMERIC(8,4) NOT NULL,
    commission_pct  NUMERIC(8,4) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);
