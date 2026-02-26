package com.mar.stockregister.repository;

import com.mar.stockregister.model.ItemCondition;
import com.mar.stockregister.model.StockItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StockItemRepository extends JpaRepository<StockItem, Long> {

    List<StockItem> findAllByOrderByNameAsc();

    Optional<StockItem> findByAssetCode(String assetCode);

    List<StockItem> findByRoom_IdOrderByNameAsc(Long roomId);

    List<StockItem> findByRoom_Department_IdOrderByRoom_NameAscNameAsc(Long departmentId);

    List<StockItem> findByCategory_IdOrderByNameAsc(Long categoryId);

    List<StockItem> findByConditionOrderByNameAsc(ItemCondition condition);

    @Query("SELECT s FROM StockItem s WHERE " +
           "LOWER(s.name) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
           "LOWER(s.assetCode) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
           "LOWER(s.serialNumber) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
           "LOWER(s.vendor) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
           "LOWER(s.remarks) LIKE LOWER(CONCAT('%', :kw, '%')) " +
           "ORDER BY s.name")
    List<StockItem> search(@Param("kw") String keyword);

    @Query("SELECT COUNT(s) FROM StockItem s WHERE s.room.department.id = :deptId")
    long countByDepartmentId(@Param("deptId") Long departmentId);

    @Query("SELECT COALESCE(SUM(s.quantity * s.purchasePrice), 0) FROM StockItem s")
    double sumTotalValue();

    @Query("SELECT COALESCE(SUM(s.quantity * s.purchasePrice), 0) FROM StockItem s WHERE s.room.department.id = :deptId")
    double sumValueByDepartment(@Param("deptId") Long departmentId);
}
