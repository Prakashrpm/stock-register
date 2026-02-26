package com.mar.stockregister.controller;

import com.mar.stockregister.model.ItemCondition;
import com.mar.stockregister.service.StockService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/reports")
public class ReportController {

    private final StockService service;

    public ReportController(StockService service) {
        this.service = service;
    }

    @GetMapping
    public String reports(Model model) {
        model.addAttribute("categorySummary",  service.getCategorySummary());
        model.addAttribute("deptSummary",      service.getDeptSummary());
        model.addAttribute("conditionSummary", service.getConditionSummary());
        model.addAttribute("rooms",            service.getAllRooms());
        model.addAttribute("poorItems",        service.getItemsByCondition(ItemCondition.POOR));
        model.addAttribute("repairItems",      service.getItemsByCondition(ItemCondition.UNDER_REPAIR));
        model.addAttribute("condemnItems",     service.getItemsByCondition(ItemCondition.CONDEMNED));
        model.addAttribute("maintLogs",        service.getAllMaintLogs());
        model.addAttribute("totalMaintCost",   service.getAllMaintLogs()
                .stream().mapToDouble(m -> m.getCost() != null ? m.getCost() : 0).sum());
        model.addAttribute("stats",            service.getDashboardStats());
        return "reports/index";
    }
}
