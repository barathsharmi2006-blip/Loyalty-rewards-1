package com.loyalty.rewards.config;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.util.UUID;

@Configuration
public class JacksonConfig {

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer uuidTrimmingCustomizer() {
        return builder -> builder.deserializerByType(UUID.class, new JsonDeserializer<UUID>() {
            @Override
            public UUID deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
                String text = p.getText();
                if (text == null) {
                    return null;
                }
                // Trim whitespaces and remove hidden non-printable characters
                text = text.trim().replaceAll("[\\p{Cc}\\p{Cf}\\p{Zl}\\p{Zp}]", "");
                if (text.isEmpty()) {
                    return null;
                }
                try {
                    return UUID.fromString(text);
                } catch (IllegalArgumentException e) {
                    throw ctxt.weirdStringException(text, UUID.class, "Invalid UUID string format: " + text);
                }
            }
        });
    }
}
