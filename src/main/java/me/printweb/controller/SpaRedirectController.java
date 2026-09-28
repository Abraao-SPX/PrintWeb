package me.printweb.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaRedirectController {

    // Redireciona rotas da SPA para o index.html do React.
    // Suporta rotas de 1 segmento (ex: /planos, /sys-health-check-m9x2) 
    // e rotas aninhadas multi-segmento (ex: /shared/{token}), ignorando arquivos estáticos com extensão.
    @RequestMapping(value = {
        "/{path:[^\\.]*}",
        "/*/{path:[^\\.]*}",
        "/shared/**"
    })
    public String redirect() {
        return "forward:/index.html";
    }
}
