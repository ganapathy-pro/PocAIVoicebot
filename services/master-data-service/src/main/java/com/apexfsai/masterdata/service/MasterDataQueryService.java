package com.apexfsai.masterdata.service;

import com.apexfsai.common.persistence.TenantSessionExecutor;
import com.apexfsai.masterdata.domain.BrokerView;
import com.apexfsai.masterdata.domain.LobView;
import com.apexfsai.masterdata.domain.ReinsurerView;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class MasterDataQueryService {

    private final JdbcTemplate jdbc;
    private final TenantSessionExecutor sessions;

    public MasterDataQueryService(JdbcTemplate jdbc, TenantSessionExecutor sessions) {
        this.jdbc = jdbc;
        this.sessions = sessions;
    }

    public List<ReinsurerView> listReinsurers(String partnerType) {
        return sessions.execute(() -> {
            if (partnerType != null && !partnerType.isBlank()) {
                return jdbc.query(
                        """
                                SELECT id, code, name, country_code, rating, partner_type, active
                                FROM master.reinsurers WHERE partner_type = ? ORDER BY name
                                """,
                        this::mapReinsurer,
                        partnerType);
            }
            return jdbc.query(
                    """
                            SELECT id, code, name, country_code, rating, partner_type, active
                            FROM master.reinsurers ORDER BY name
                            """,
                    this::mapReinsurer);
        });
    }

    public List<BrokerView> listBrokers() {
        return sessions.execute(() -> jdbc.query(
                "SELECT id, code, name, contact_email, active FROM master.brokers ORDER BY name",
                (rs, i) -> new BrokerView(
                        rs.getObject("id", UUID.class),
                        rs.getString("code"),
                        rs.getString("name"),
                        rs.getString("contact_email"),
                        rs.getBoolean("active"))));
    }

    public List<LobView> listLobs() {
        return sessions.execute(() -> jdbc.query(
                "SELECT id, code, name, line_type FROM master.lines_of_business ORDER BY code",
                (rs, i) -> new LobView(
                        rs.getObject("id", UUID.class),
                        rs.getString("code"),
                        rs.getString("name"),
                        rs.getString("line_type"))));
    }

    private ReinsurerView mapReinsurer(java.sql.ResultSet rs, int i) throws java.sql.SQLException {
        return new ReinsurerView(
                rs.getObject("id", UUID.class),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("country_code"),
                rs.getString("rating"),
                rs.getString("partner_type"),
                rs.getBoolean("active"));
    }
}
