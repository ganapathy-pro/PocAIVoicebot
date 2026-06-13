-- Platform stored procedures

CREATE OR REPLACE FUNCTION platform.sp_set_tenant_context(
    p_tenant_id UUID,
    p_user_id UUID DEFAULT NULL
) RETURNS VOID AS $$
BEGIN
    PERFORM set_config('app.tenant_id', p_tenant_id::TEXT, true);
    IF p_user_id IS NOT NULL THEN
        PERFORM set_config('app.user_id', p_user_id::TEXT, true);
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION treaty.sp_validate_treaty(
    p_tenant_id UUID,
    p_treaty_id UUID
) RETURNS JSONB AS $$
DECLARE
    v_treaty RECORD;
    v_participant_count INT;
    v_errors JSONB := '[]'::JSONB;
BEGIN
    PERFORM platform.sp_set_tenant_context(p_tenant_id);

    SELECT * INTO v_treaty FROM treaty.treaties WHERE id = p_treaty_id AND tenant_id = p_tenant_id;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('valid', false, 'errors', jsonb_build_array('Treaty not found'));
    END IF;

    IF v_treaty.valid_to < v_treaty.valid_from THEN
        v_errors := v_errors || jsonb_build_array('valid_to must be after valid_from');
    END IF;

    SELECT COUNT(*) INTO v_participant_count
    FROM treaty.participants WHERE treaty_id = p_treaty_id AND tenant_id = p_tenant_id;

    IF v_participant_count = 0 THEN
        v_errors := v_errors || jsonb_build_array('At least one participant required');
    END IF;

    RETURN jsonb_build_object(
        'valid', jsonb_array_length(v_errors) = 0,
        'errors', v_errors,
        'treaty_id', p_treaty_id,
        'reference', v_treaty.reference
    );
END;
$$ LANGUAGE plpgsql;
