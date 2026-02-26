package com.mar.stockregister.service;

import com.mar.stockregister.model.*;
import com.mar.stockregister.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@Transactional
public class StockService {

    private final StockItemRepository itemRepo;
    private final DepartmentRepository deptRepo;
    private final RoomRepository roomRepo;
    private final CategoryRepository catRepo;
    private final MaintenanceLogRepository maintRepo;

    public StockService(StockItemRepository itemRepo, DepartmentRepository deptRepo,
                        RoomRepository roomRepo, CategoryRepository catRepo,
                        MaintenanceLogRepository maintRepo) {
        this.itemRepo = itemRepo;
        this.deptRepo = deptRepo;
        this.roomRepo = roomRepo;
        this.catRepo  = catRepo;
        this.maintRepo = maintRepo;
    }

    // ── Asset Code ──────────────────────────────────────────────────────────
    public String generateAssetCode(Category category) {
        String prefix = category != null
                ? category.getName().substring(0, Math.min(3, category.getName().length())).toUpperCase()
                : "AST";
        long count = itemRepo.count() + 1;
        return String.format("%s-%04d", prefix, count);
    }

    // ── Stock Items ─────────────────────────────────────────────────────────
    public List<StockItem> getAllItems()                     { return itemRepo.findAllByOrderByNameAsc(); }
    public Optional<StockItem> getItem(Long id)             { return itemRepo.findById(id); }
    public Optional<StockItem> getItemByCode(String code)   { return itemRepo.findByAssetCode(code); }
    public List<StockItem> getItemsByRoom(Long roomId)       { return itemRepo.findByRoom_IdOrderByNameAsc(roomId); }
    public List<StockItem> getItemsByDept(Long deptId)       { return itemRepo.findByRoom_Department_IdOrderByRoom_NameAscNameAsc(deptId); }
    public List<StockItem> getItemsByCategory(Long catId)    { return itemRepo.findByCategory_IdOrderByNameAsc(catId); }
    public List<StockItem> getItemsByCondition(ItemCondition c) { return itemRepo.findByConditionOrderByNameAsc(c); }
    public List<StockItem> searchItems(String keyword)       { return itemRepo.search(keyword); }

    public StockItem saveItem(StockItem item) {
        if (item.getAssetCode() == null || item.getAssetCode().isBlank()) {
            item.setAssetCode(generateAssetCode(item.getCategory()));
        }
        return itemRepo.save(item);
    }

    public void deleteItem(Long id) { itemRepo.deleteById(id); }

    // ── Departments ─────────────────────────────────────────────────────────
    public List<Department> getAllDepartments()           { return deptRepo.findAllByOrderByNameAsc(); }
    public Optional<Department> getDept(Long id)         { return deptRepo.findById(id); }
    public Department saveDept(Department d)             { return deptRepo.save(d); }
    public void deleteDept(Long id)                      { deptRepo.deleteById(id); }
    public long countRoomsForDept(Long id)               { return roomRepo.countByDepartment_Id(id); }
    public long countItemsForDept(Long id)               { return itemRepo.countByDepartmentId(id); }

    // ── Rooms ────────────────────────────────────────────────────────────────
    public List<Room> getAllRooms()                       { return roomRepo.findAllByOrderByDepartment_NameAscNameAsc(); }
    public List<Room> getRoomsByDept(Long deptId)         { return roomRepo.findByDepartment_IdOrderByNameAsc(deptId); }
    public List<Room> getRoomsByType(RoomType type)       { return roomRepo.findByRoomTypeOrderByNameAsc(type); }
    public Optional<Room> getRoom(Long id)               { return roomRepo.findById(id); }
    public Room saveRoom(Room r)                         { return roomRepo.save(r); }
    public void deleteRoom(Long id)                      { roomRepo.deleteById(id); }

    // ── Categories ───────────────────────────────────────────────────────────
    public List<Category> getAllCategories()             { return catRepo.findAllByOrderByNameAsc(); }
    public Optional<Category> getCategory(Long id)      { return catRepo.findById(id); }
    public Category saveCategory(Category c)            { return catRepo.save(c); }
    public void deleteCategory(Long id)                 { catRepo.deleteById(id); }

    // ── Maintenance ──────────────────────────────────────────────────────────
    public List<MaintenanceLog> getAllMaintLogs()            { return maintRepo.findAllByOrderByLogDateDesc(); }
    public List<MaintenanceLog> getMaintByItem(Long itemId)  { return maintRepo.findByItem_IdOrderByLogDateDesc(itemId); }
    public MaintenanceLog saveMaint(MaintenanceLog log)      { return maintRepo.save(log); }
    public void deleteMaint(Long id)                        { maintRepo.deleteById(id); }
    public double getMaintCostForItem(Long itemId)          { return maintRepo.sumCostByItemId(itemId); }

    // ── Dashboard Stats ──────────────────────────────────────────────────────
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalDepts",   deptRepo.count());
        stats.put("totalRooms",   roomRepo.count());
        stats.put("totalItems",   itemRepo.count());
        stats.put("totalValue",   itemRepo.sumTotalValue());
        stats.put("goodCount",    itemRepo.findByConditionOrderByNameAsc(ItemCondition.GOOD).size());
        stats.put("repairCount",  (long) itemRepo.findByConditionOrderByNameAsc(ItemCondition.UNDER_REPAIR).size()
                                + itemRepo.findByConditionOrderByNameAsc(ItemCondition.POOR).size());
        stats.put("condemnCount", itemRepo.findByConditionOrderByNameAsc(ItemCondition.CONDEMNED).size());
        return stats;
    }

    // ── Report Helpers ───────────────────────────────────────────────────────
    public List<Map<String, Object>> getCategorySummary() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Category cat : getAllCategories()) {
            List<StockItem> items = getItemsByCategory(cat.getId());
            if (items.isEmpty()) continue;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name",      cat.getName());
            row.put("itemCount", items.size());
            row.put("totalQty",  items.stream().mapToInt(s -> s.getQuantity() != null ? s.getQuantity() : 0).sum());
            row.put("totalValue",items.stream().mapToDouble(StockItem::getTotalValue).sum());
            result.add(row);
        }
        return result;
    }

    public List<Map<String, Object>> getDeptSummary() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Department d : getAllDepartments()) {
            List<StockItem> items = getItemsByDept(d.getId());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name",      d.getName());
            row.put("itemCount", items.size());
            row.put("totalQty",  items.stream().mapToInt(s -> s.getQuantity() != null ? s.getQuantity() : 0).sum());
            row.put("totalValue",items.stream().mapToDouble(StockItem::getTotalValue).sum());
            result.add(row);
        }
        return result;
    }

    public Map<String, Long> getConditionSummary() {
        Map<String, Long> map = new LinkedHashMap<>();
        for (ItemCondition c : ItemCondition.values()) {
            map.put(c.getDisplayName(), (long) getItemsByCondition(c).size());
        }
        return map;
    }
}
