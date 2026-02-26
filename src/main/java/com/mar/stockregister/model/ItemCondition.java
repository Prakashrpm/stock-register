package com.mar.stockregister.model;

public enum ItemCondition {
    GOOD("Good"),
    FAIR("Fair"),
    POOR("Poor"),
    UNDER_REPAIR("Under Repair"),
    CONDEMNED("Condemned / Disposed");

    private final String displayName;

    ItemCondition(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    @Override
    public String toString() {
        return displayName;
    }

    public static ItemCondition fromString(String text) {
        for (ItemCondition ic : ItemCondition.values()) {
            if (ic.name().equalsIgnoreCase(text) || ic.displayName.equalsIgnoreCase(text)) {
                return ic;
            }
        }
        return GOOD;
    }
}
