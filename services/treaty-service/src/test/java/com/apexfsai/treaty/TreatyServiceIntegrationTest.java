package com.apexfsai.treaty;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class TreatyServiceIntegrationTest {

    private static final String DEMO_TENANT = "11111111-1111-1111-1111-111111111111";
    private static final String DEMO_TREATY = "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee";

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("apex_fs_ai")
            .withUsername("apex")
            .withPassword("apex");

    @DynamicPropertySource
    static void datasourceProps(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("spring.flyway.enabled", () -> "true");
        registry.add("spring.flyway.schemas", () -> "platform");
        registry.add("spring.flyway.locations", () ->
                "filesystem:../tenant-service/src/main/resources/db/migration");
    }

    @Autowired
    private MockMvc mockMvc;

    @Test
    void listsDemoTreaty() throws Exception {
        mockMvc.perform(get("/treaties").header("X-Tenant-Id", DEMO_TENANT))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].reference").value("ADNIC/QS/MOTOR/2025"));
    }

    @Test
    void validatesDemoTreaty() throws Exception {
        mockMvc.perform(post("/treaties/" + DEMO_TREATY + "/validate").header("X-Tenant-Id", DEMO_TENANT))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.valid").value(true));
    }
}
