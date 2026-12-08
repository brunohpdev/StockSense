package com.stocksense.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.stocksense.backend.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("demo")
class StockSenseIntegrationTest {
    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper json;
    @Autowired
    ProductRepository products;

    String token() throws Exception {
        var result = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"admin@stocksense.local\",\"password\":\"DemoStock123!\"}")).andExpect(status().isOk()).andReturn();
        return "Bearer " + json.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void healthAndProtection() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk());
        mvc.perform(get("/api/products")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/dashboard").header("Authorization", token())).andExpect(status().isOk()).andExpect(jsonPath("$.monthlyRevenue").isNumber());
    }

    @Test
    void invalidLogin() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"admin@stocksense.local\",\"password\":\"incorrect\"}")).andExpect(status().isUnauthorized());
    }

    @Test
    void saleDecreasesStockAndRejectsInsufficientStock() throws Exception {
        var p = products.findAll().stream().filter(x -> x.sku.equals("NOTE-001")).findFirst().orElseThrow();
        int before = p.quantity;
        String auth = token();
        mvc.perform(post("/api/sales").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content("{\"items\":[{\"productId\":" + p.id + ",\"quantity\":1}]}")).andExpect(status().isCreated()).andExpect(jsonPath("$.total").value(3500.0));
        assertThat(products.findById(p.id).orElseThrow().quantity).isEqualTo(before - 1);
        mvc.perform(post("/api/sales").header("Authorization", auth).contentType(MediaType.APPLICATION_JSON).content("{\"items\":[{\"productId\":" + p.id + ",\"quantity\":100000}]}")).andExpect(status().isConflict());
        assertThat(products.findById(p.id).orElseThrow().quantity).isEqualTo(before - 1);
    }

    @Test
    void rejectsInvalidManualMovement() throws Exception {
        mvc.perform(post("/api/stock/movements").header("Authorization", token()).contentType(MediaType.APPLICATION_JSON).content("{\"productId\":1,\"kind\":\"IN\",\"quantity\":0,\"reason\":\"test\"}")).andExpect(status().isBadRequest());
    }
}
