package com.mar.stockregister.repository;

import com.mar.stockregister.model.MaintenanceLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MaintenanceLogRepository extends JpaRepository<MaintenanceLog, Long> {

    List<MaintenanceLog> findByItem_IdOrderByLogDateDesc(Long itemId);

    List<MaintenanceLog> findAllByOrderByLogDateDesc();

    @Query("SELECT COALESCE(SUM(m.cost), 0) FROM MaintenanceLog m WHERE m.item.id = :itemId")
    double sumCostByItemId(@Param("itemId") Long itemId);

    @Query("SELECT COALESCE(SUM(m.cost), 0) FROM MaintenanceLog m")
    double sumTotalCost();
}
