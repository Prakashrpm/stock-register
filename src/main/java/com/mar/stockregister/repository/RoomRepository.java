package com.mar.stockregister.repository;

import com.mar.stockregister.model.Room;
import com.mar.stockregister.model.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findAllByOrderByDepartment_NameAscNameAsc();
    List<Room> findByDepartment_IdOrderByNameAsc(Long departmentId);
    List<Room> findByRoomTypeOrderByNameAsc(RoomType roomType);
    long countByDepartment_Id(Long departmentId);
}
