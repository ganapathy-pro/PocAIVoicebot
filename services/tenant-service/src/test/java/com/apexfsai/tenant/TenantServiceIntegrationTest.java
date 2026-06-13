package com.apexfsai.tenant;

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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class TenantServiceIntegrationTest {

  private static final String DEMO_TENANT = "11111111-1111-1111-1111-111111111111";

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
  }

  @Autowired
  private MockMvc mockMvc;

  @Test
  void healthReturnsUp() throws Exception {
    mockMvc.perform(get("/health"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("UP"));
  }

  @Test
  void currentTenantRequiresHeader() throws Exception {
    mockMvc.perform(get("/tenant/current"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void currentTenantReturnsAdnic() throws Exception {
    mockMvc.perform(get("/tenant/current").header("X-Tenant-Id", DEMO_TENANT))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.slug").value("adnic"))
        .andExpect(jsonPath("$.data.defaultCompany.code").value("ADNIC"));
  }
}
