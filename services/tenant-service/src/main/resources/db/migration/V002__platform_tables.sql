-- Platform component: tenants, companies, component registry, configuration engine

CREATE TABLE platform.tenants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug            VARCHAR(64) NOT NULL UNIQUE,
    name            VARCHAR(256) NOT NULL,
    tier            VARCHAR(32) NOT NULL DEFAULT 'professional',
    status          VARCHAR(32) NOT NULL DEFAULT 'active',
    settings        JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE platform.companies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES platform.tenants(id),
    code            VARCHAR(16) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    country_code    VARCHAR(3) NOT NULL DEFAULT 'ARE',
    currency_code   VARCHAR(3) NOT NULL DEFAULT 'AED',
    is_default      BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, code)
);

CREATE TABLE platform.branches (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES platform.tenants(id),
    company_id      UUID NOT NULL REFERENCES platform.companies(id),
    code            VARCHAR(16) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, company_id, code)
);

-- Component registry (SAP-style installable components)
CREATE TABLE platform.components (
    id              VARCHAR(64) PRIMARY KEY,
    version         VARCHAR(32) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    component_type  VARCHAR(16) NOT NULL,
    manifest        JSONB NOT NULL DEFAULT '{}',
    active          BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE TABLE platform.tenant_components (
    tenant_id       UUID NOT NULL REFERENCES platform.tenants(id),
    component_id    VARCHAR(64) NOT NULL REFERENCES platform.components(id),
    enabled         BOOLEAN NOT NULL DEFAULT true,
    config_override JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    PRIMARY KEY (tenant_id, component_id)
);

-- Configuration engine (SAP customizing)
CREATE TABLE platform.configuration_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID REFERENCES platform.tenants(id),
    company_id      UUID REFERENCES platform.companies(id),
    branch_id       UUID REFERENCES platform.branches(id),
    component_id    VARCHAR(64) REFERENCES platform.components(id),
    config_key      VARCHAR(128) NOT NULL,
    value_json      JSONB NOT NULL,
    scope           VARCHAR(16) NOT NULL,
    effective_from  DATE NOT NULL DEFAULT CURRENT_DATE,
    effective_to    DATE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);

CREATE INDEX idx_config_lookup ON platform.configuration_entries
    (tenant_id, component_id, config_key);

-- Hook registrations (SAP BAdI equivalent)
CREATE TABLE platform.hook_registrations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES platform.tenants(id),
    component_id    VARCHAR(64) NOT NULL,
    hook_id         VARCHAR(128) NOT NULL,
    implementation  VARCHAR(256) NOT NULL,
    priority        INT NOT NULL DEFAULT 100,
    active          BOOLEAN NOT NULL DEFAULT true,
    config_json     JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    UNIQUE (tenant_id, hook_id, implementation)
);

CREATE TABLE platform.audit_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    actor_id        UUID,
    entity_type     VARCHAR(64) NOT NULL,
    entity_id       UUID,
    action          VARCHAR(64) NOT NULL,
    payload         JSONB NOT NULL DEFAULT '{}',
    correlation_id  VARCHAR(128),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID
);

CREATE INDEX idx_audit_tenant ON platform.audit_events (tenant_id, created_at DESC);
