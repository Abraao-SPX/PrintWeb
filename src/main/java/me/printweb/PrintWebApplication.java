package me.printweb;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PrintWebApplication {

    public static void main(String[] args) {
        SpringApplication.run(PrintWebApplication.class, args);
    }
}
