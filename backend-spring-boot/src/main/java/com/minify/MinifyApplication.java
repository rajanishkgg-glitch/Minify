package com.minify;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class MinifyApplication {

    public static void main(String[] args) {
        SpringApplication.run(MinifyApplication.class, args);
    }
}
