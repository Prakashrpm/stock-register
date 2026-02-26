package com.mar.stockregister.controller;

import com.mar.stockregister.service.StockService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    private final StockService service;

    public HomeController(StockService service) {
        this.service = service;
    }

    @GetMapping("/")
    public String dashboard(Model model) {
        model.addAttribute("stats",   service.getDashboardStats());
        model.addAttribute("depts",   service.getAllDepartments());
        model.addAttribute("deptSummary", service.getDeptSummary());
        return "index";
    }
}
