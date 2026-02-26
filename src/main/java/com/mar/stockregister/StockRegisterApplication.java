package com.mar.stockregister;

import com.mar.stockregister.model.*;
import com.mar.stockregister.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class StockRegisterApplication {

    public static void main(String[] args) {
        SpringApplication.run(StockRegisterApplication.class, args);
    }

    @Bean
    CommandLineRunner seedData(DepartmentRepository deptRepo,
                               CategoryRepository catRepo) {
        return args -> {
            // Seed departments only if none exist
            if (deptRepo.count() == 0) {
                String[][] depts = {
                    {"Computer Science",         "Dr. A. Joseph",   "Block A, 2nd Floor"},
                    {"Electronics & Communication","Dr. M. Varghese","Block B, 1st Floor"},
                    {"Biotechnology",            "Dr. S. Philip",   "Block C, Ground Floor"},
                    {"English",                  "Prof. R. Thomas", "Block D, 1st Floor"},
                    {"Mathematics",              "Prof. L. George", "Block A, 1st Floor"},
                    {"Physics",                  "Dr. K. Mathew",   "Block B, 2nd Floor"},
                    {"Chemistry",                "Dr. P. Antony",   "Block C, 1st Floor"},
                    {"Commerce",                 "Prof. T. Abraham","Block D, Ground Floor"},
                    {"Physical Education",       "Mr. B. Chacko",   "Sports Complex"},
                    {"Library & Information",    "Mrs. A. Kurian",  "Central Block"}
                };
                for (String[] d : depts) {
                    Department dept = new Department();
                    dept.setName(d[0]);
                    dept.setHeadName(d[1]);
                    dept.setLocation(d[2]);
                    deptRepo.save(dept);
                }
            }

            // Seed categories only if none exist
            if (catRepo.count() == 0) {
                String[][] cats = {
                    {"Furniture",      "Desks, Chairs, Benches, Tables, Almirahs"},
                    {"Electrical",     "Fans, Tube Lights, Switches, Wiring, AC Units"},
                    {"Electronics",    "Projectors, Smart Boards, TVs, Speakers"},
                    {"Computing",      "Computers, Laptops, Printers, Scanners, UPS"},
                    {"Lab Equipment",  "Microscopes, Oscilloscopes, Spectrometers"},
                    {"Sports & Gym",   "Treadmills, Gym Equipment, Sports Kits, Mats"},
                    {"Library",        "Books, Journals, Racks, Digital Resources"},
                    {"Sanitation",     "Dustbins, Cleaning Equipment, First Aid Kits"},
                    {"Networking",     "Routers, Switches, Cables, Access Points"},
                    {"Stationery",     "Chalk, Markers, Dusters, Chart Papers"}
                };
                for (String[] c : cats) {
                    catRepo.save(new Category(c[0], c[1]));
                }
            }
        };
    }
}
