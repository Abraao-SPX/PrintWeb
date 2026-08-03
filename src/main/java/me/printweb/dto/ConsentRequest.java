package me.printweb.dto;

import java.util.List;

public record ConsentRequest(
    List<String> consentTypes, // ex: ["COOKIES_ESSENTIAL", "COOKIES_ANALYTICS"]
    String consentVersion,
    Long userId // optional
) {}
