package com.apexfsai.masterdata.domain;

import java.util.UUID;

public record BrokerView(UUID id, String code, String name, String contactEmail, boolean active) {
}
