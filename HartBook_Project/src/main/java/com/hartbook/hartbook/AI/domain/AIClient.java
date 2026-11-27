package com.hartbook.hartbook.AI.domain;

public interface AIClient {
    public String apiKey = "";
    public String model = "";

    public String generate(String prompt);
}
