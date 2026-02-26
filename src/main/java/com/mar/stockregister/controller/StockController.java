package com.mar.stockregister.controller;

import com.mar.stockregister.model.*;
import com.mar.stockregister.service.StockService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;

@Controller
@RequestMapping("/stock")
public class StockController {

    private final StockService service;

    public StockController(StockService service) {
        this.service = service;
    }

    @GetMapping
    public String list(@RequestParam(required = false) String search,
                       @RequestParam(required = false) Long roomId,
                       @RequestParam(required = false) Long deptId,
                       @RequestParam(required = false) Long catId,
                       @RequestParam(required = false) String condition,
                       Model model) {
        if (search != null && !search.isBlank()) {
            model.addAttribute("items", service.searchItems(search));
            model.addAttribute("filterLabel", "Search: " + search);
        } else if (roomId != null) {
            model.addAttribute("items", service.getItemsByRoom(roomId));
            model.addAttribute("filterLabel", "Room: " + service.getRoom(roomId).map(Room::getName).orElse(""));
        } else if (deptId != null) {
            model.addAttribute("items", service.getItemsByDept(deptId));
            model.addAttribute("filterLabel", "Dept: " + service.getDept(deptId).map(Department::getName).orElse(""));
        } else if (catId != null) {
            model.addAttribute("items", service.getItemsByCategory(catId));
            model.addAttribute("filterLabel", "Category: " + service.getCategory(catId).map(Category::getName).orElse(""));
        } else if (condition != null && !condition.isBlank()) {
            ItemCondition ic = ItemCondition.valueOf(condition);
            model.addAttribute("items", service.getItemsByCondition(ic));
            model.addAttribute("filterLabel", "Condition: " + ic.getDisplayName());
        } else {
            model.addAttribute("items", service.getAllItems());
            model.addAttribute("filterLabel", "All Items");
        }
        model.addAttribute("departments", service.getAllDepartments());
        model.addAttribute("rooms",       service.getAllRooms());
        model.addAttribute("categories",  service.getAllCategories());
        model.addAttribute("conditions",  ItemCondition.values());
        return "stock/index";
    }

    @GetMapping("/new")
    public String newForm(Model model) {
        model.addAttribute("item",       new StockItem());
        model.addAttribute("rooms",      service.getAllRooms());
        model.addAttribute("categories", service.getAllCategories());
        model.addAttribute("conditions", ItemCondition.values());
        model.addAttribute("mode",       "add");
        return "stock/form";
    }

    @GetMapping("/{id}/edit")
    public String editForm(@PathVariable Long id, Model model) {
        StockItem item = service.getItem(id).orElseThrow();
        model.addAttribute("item",       item);
        model.addAttribute("rooms",      service.getAllRooms());
        model.addAttribute("categories", service.getAllCategories());
        model.addAttribute("conditions", ItemCondition.values());
        model.addAttribute("mode",       "edit");
        return "stock/form";
    }

    @PostMapping("/save")
    public String save(@ModelAttribute StockItem item,
                       @RequestParam Long roomId,
                       @RequestParam Long categoryId,
                       RedirectAttributes ra) {
        service.getRoom(roomId).ifPresent(item::setRoom);
        service.getCategory(categoryId).ifPresent(item::setCategory);
        service.saveItem(item);
        ra.addFlashAttribute("success", "Stock item saved successfully.");
        return "redirect:/stock";
    }

    @GetMapping("/{id}")
    public String detail(@PathVariable Long id, Model model) {
        StockItem item = service.getItem(id).orElseThrow();
        model.addAttribute("item",       item);
        model.addAttribute("maintLogs",  service.getMaintByItem(id));
        model.addAttribute("maintCost",  service.getMaintCostForItem(id));
        model.addAttribute("newLog",     new MaintenanceLog());
        return "stock/detail";
    }

    @PostMapping("/{id}/delete")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        service.deleteItem(id);
        ra.addFlashAttribute("success", "Item deleted.");
        return "redirect:/stock";
    }

    // ── Maintenance ──────────────────────────────────────────────────────────

    @PostMapping("/{id}/maintenance")
    public String addMaintenance(@PathVariable Long id,
                                 @ModelAttribute MaintenanceLog log,
                                 RedirectAttributes ra) {
        StockItem item = service.getItem(id).orElseThrow();
        log.setItem(item);
        if (log.getLogDate() == null || log.getLogDate().isBlank()) {
            log.setLogDate(LocalDate.now().toString());
        }
        service.saveMaint(log);
        ra.addFlashAttribute("success", "Maintenance record added.");
        return "redirect:/stock/" + id;
    }

    @PostMapping("/maintenance/{logId}/delete")
    public String deleteMaintenance(@PathVariable Long logId,
                                    @RequestParam Long itemId,
                                    RedirectAttributes ra) {
        service.deleteMaint(logId);
        ra.addFlashAttribute("success", "Record deleted.");
        return "redirect:/stock/" + itemId;
    }
}
