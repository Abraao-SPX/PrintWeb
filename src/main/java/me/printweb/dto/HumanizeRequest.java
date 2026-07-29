package me.printweb.dto;

public class HumanizeRequest {
    private String text;

    public HumanizeRequest() {
    }

    public HumanizeRequest(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
