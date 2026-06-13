CREATE OR REPLACE FUNCTION treaty.sp_activate_treaty(
    p_tenant_id UUID,
    p_treaty_id UUID,
    p_actor_id UUID DEFAULT NULL
) RETURNS JSONB AS $$
DECLARE
    v_validation JSONB;
BEGIN
    PERFORM platform.sp_set_tenant_context(p_tenant_id, p_actor_id);

    v_validation := treaty.sp_validate_treaty(p_tenant_id, p_treaty_id);
    IF NOT (v_validation->>'valid')::BOOLEAN THEN
        RETURN jsonb_build_object('success', false, 'errors', v_validation->'errors');
    END IF;

    UPDATE treaty.treaties
    SET aux_status = 'activated_final',
        updated_at = now(),
        updated_by = p_actor_id
    WHERE id = p_treaty_id AND tenant_id = p_tenant_id;

    INSERT INTO platform.audit_events (tenant_id, actor_id, entity_type, entity_id, action, payload)
    VALUES (p_tenant_id, p_actor_id, 'treaty', p_treaty_id, 'ACTIVATED',
            jsonb_build_object('aux_status', 'activated_final'));

    RETURN jsonb_build_object(
        'success', true,
        'treaty_id', p_treaty_id,
        'aux_status', 'activated_final'
    );
END;
$$ LANGUAGE plpgsql;
