-- Master data component tables

CREATE TABLE master.currencies (
    code            VARCHAR(3) PRIMARY KEY,
    name            VARCHAR(128) NOT NULL,
    decimal_places  INT NOT NULL DEFAULT 2
);

CREATE TABLE master.countries (
    code            VARCHAR(3) PRIMARY KEY,
    name            VARCHAR(128) NOT NULL
);

CREATE TABLE master.lines_of_business (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    code            VARCHAR(32) NOT NULL,
    name            VARCHAR(128) NOT NULL,
    line_type       VARCHAR(16) NOT NULL DEFAULT 'non-life',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, code)
);

CREATE TABLE master.cedants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    company_id      UUID,
    code            VARCHAR(32) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    active          BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, code)
);

CREATE TABLE master.reinsurers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    code            VARCHAR(32) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    country_code    VARCHAR(3),
    rating          VARCHAR(16),
    partner_type    VARCHAR(16) NOT NULL DEFAULT 'reinsurer',
    active          BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, code)
);

CREATE TABLE master.brokers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    code            VARCHAR(32) NOT NULL,
    name            VARCHAR(256) NOT NULL,
    contact_email   VARCHAR(256),
    active          BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID,
    UNIQUE (tenant_id, code)
);

CREATE TABLE master.approved_security (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL,
    reinsurer_id    UUID NOT NULL REFERENCES master.reinsurers(id),
    allowed_exposure NUMERIC(18,2) NOT NULL,
    valid_from      DATE NOT NULL,
    valid_to        DATE,
    workflow_status VARCHAR(32) NOT NULL DEFAULT 'approved',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by      UUID,
    updated_at      TIMESTAMPTZ,
    updated_by      UUID
);
