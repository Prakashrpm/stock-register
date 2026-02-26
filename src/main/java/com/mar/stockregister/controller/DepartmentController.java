package com.mar.stockregister.controller;

import com.mar.stockregister.model.Department;
import com.mar.stockregister.service.StockService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/departments")
public class DepartmentController {

    private final StockService service;

    public DepartmentController(StockService service) {
        this.service = service;
    }

    @GetMapping
    public String list(Model model) {
        model.addAttribute("departments", service.getAllDepartments());
        model.addAttribute("dept", new Department());
        return "departments/index";
    }

    @PostMapping("/save")
    public String save(@ModelAttribute Department dept, RedirectAttributes ra) {
        service.saveDept(dept);
        ra.addFlashAttribute("success",
                (dept.getId() == null ? "Department added" : "Department updated") + " successfully.");
        return "redirect:/departments";
    }

    @GetMapping("/{id}/edit")
    @ResponseBody
    public Department editJson(@PathVariable Long id) {
        return service.getDept(id).orElseThrow();
    }

    @PostMapping("/{id}/delete")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        long rooms = service.countRoomsForDept(id);
        long items = service.countItemsForDept(id);
        if (rooms > 0 || items > 0) {
            ra.addFlashAttribute("error",
                    "Cannot delete: department has " + rooms + " rooms and " + items + " stock items.");
            return "redirect:/departments";
        }
        service.deleteDept(id);
        ra.addFlashAttribute("success", "Department deleted.");
        return "redirect:/departments";
    }
}
