package com.ibtm.web.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.ibtm.web.auth.AuthService;

/*
    Três configurações gerais para todo o backend, num sítio só:

    1. CORS — o frontend (Vite) e o backend correm em portas
       diferentes (5173 e 8090), por isso o browser bloqueia os
       pedidos sem isto. Vale para "/api/**" — não é preciso repetir
       isto em cada controller. As origens permitidas vêm de
       "app-cors.allowed-origins" (application.yaml), que por sua
       vez lê a variável de ambiente CORS_ALLOWED_ORIGINS em
       produção — nunca fixar aqui o endereço final do site.

    2. Ficheiros enviados (uploads/) — para o browser conseguir
       mostrar as fotos/vídeos/imagens de cartões que a
       Administração envia, o endereço "/uploads/**" tem de apontar
       para a pasta real "uploads/" no disco (fora do "target/").

    3. Protecção da Administração — SecurityInterceptor.java explica
       a regra completa; aqui só se regista para correr em todos os
       pedidos "/api/**".
*/
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final AuthService authService;

    @Value("${app-cors.allowed-origins}")
    private String allowedOrigins;

    public CorsConfig(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins.split(","))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new SecurityInterceptor(authService)).addPathPatterns("/api/**");
    }
}
