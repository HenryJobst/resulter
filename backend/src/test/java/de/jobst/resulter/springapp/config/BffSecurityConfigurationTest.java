package de.jobst.resulter.springapp.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.assertj.core.api.Assertions.assertThat;

class BffSecurityConfigurationTest {

    @Test
    void anonymousBffRequestBehindPathPrefixGets401() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/bff/user");
        request.setContextPath("/api");
        request.setServletPath("/bff/user");
        MockHttpServletResponse response = new MockHttpServletResponse();

        BffSecurityConfiguration.handleUnauthenticated(request, response);

        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getRedirectedUrl()).isNull();
    }
}
