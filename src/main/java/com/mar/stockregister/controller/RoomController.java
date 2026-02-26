package com.mar.stockregister.controller;

import com.mar.stockregister.model.*;
import com.mar.stockregister.service.StockService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/rooms")
public class RoomController {

    private final StockService service;

    public RoomController(StockService service) {
        this.service = service;
    }

    @GetMapping
    public String list(@RequestParam(required = false) Long deptId,
                       @RequestParam(required = false) String type,
                       Model model) {
        if (deptId != null) {
            model.addAttribute("rooms", service.getRoomsByDept(deptId));
            model.addAttribute("filterLabel", service.getDept(deptId).map(Department::getName).orElse(""));
        } else if (type != null && !type.isBlank()) {
            RoomType rt = RoomType.valueOf(type);
            model.addAttribute("rooms", service.getRoomsByType(rt));
            model.addAttribute("filterLabel", rt.getDisplayName());
        } else {
            model.addAttribute("rooms", service.getAllRooms());
            model.addAttribute("filterLabel", "All");
        }
        model.addAttribute("departments", service.getAllDepartments());
        model.addAttribute("roomTypes",   RoomType.values());
        model.addAttribute("room",        new Room());
        return "rooms/index";
    }

    @PostMapping("/save")
    public String save(@ModelAttribute Room room,
                       @RequestParam Long departmentId,
                       RedirectAttributes ra) {
        service.getDept(departmentId).ifPresent(room::setDepartment);
        service.saveRoom(room);
        ra.addFlashAttribute("success",
                (room.getId() == null ? "Room added" : "Room updated") + " successfully.");
        return "redirect:/rooms";
    }

    @GetMapping("/{id}/edit")
    @ResponseBody
    public RoomDto editJson(@PathVariable Long id) {
        Room r = service.getRoom(id).orElseThrow();
        return new RoomDto(r);
    }

    @PostMapping("/{id}/delete")
    public String delete(@PathVariable Long id, RedirectAttributes ra) {
        service.deleteRoom(id);
        ra.addFlashAttribute("success", "Room deleted.");
        return "redirect:/rooms";
    }

    // Minimal DTO for JSON response
    public static class RoomDto {
        public Long id;
        public String name;
        public String roomType;
        public Long departmentId;
        public int floor;
        public int capacity;
        public String description;

        RoomDto(Room r) {
            id = r.getId();
            name = r.getName();
            roomType = r.getRoomType() != null ? r.getRoomType().name() : "";
            departmentId = r.getDepartment() != null ? r.getDepartment().getId() : null;
            floor = r.getFloor() != null ? r.getFloor() : 0;
            capacity = r.getCapacity() != null ? r.getCapacity() : 0;
            description = r.getDescription();
        }
    }
}
