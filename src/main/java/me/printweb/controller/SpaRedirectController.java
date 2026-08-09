package me.printweb.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaRedirectController {

    // Redireciona todas as rotas que não contêm um ponto (arquivos estáticos) 
    // e que não começam com /api para o index.html do React
    @RequestMapping(value = "/{path:[^\\.]*}")
    public String redirect() {
        return "forward:/index.html";
    }
}
