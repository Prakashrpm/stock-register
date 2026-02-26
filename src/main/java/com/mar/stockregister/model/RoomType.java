package com.mar.stockregister.model;

public enum RoomType {
    CLASSROOM("Class Room"),
    COMPUTER_LAB("Computer Lab"),
    ELECTRONICS_LAB("Electronics Lab"),
    BIOTECH_LAB("Biotechnology Lab"),
    LANGUAGE_LAB("Language Lab"),
    SEMINAR_HALL("Seminar Hall"),
    GYM("Gymnasium"),
    DIGITAL_LIBRARY("Digital Library"),
    STAFF_ROOM("Staff Room"),
    PRINCIPAL_OFFICE("Principal Office"),
    ADMIN_OFFICE("Admin Office"),
    DEPARTMENT_OFFICE("Department Office"),
    CANTEEN("Canteen"),
    AUDITORIUM("Auditorium"),
    OTHER("Other");

    private final String displayName;

    RoomType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    @Override
    public String toString() {
        return displayName;
    }

    public static RoomType fromString(String text) {
        for (RoomType rt : RoomType.values()) {
            if (rt.name().equalsIgnoreCase(text) || rt.displayName.equalsIgnoreCase(text)) {
                return rt;
            }
        }
        return OTHER;
    }
}
