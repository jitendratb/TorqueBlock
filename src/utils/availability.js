export const LIMITED_STOCK = "Limited_stock";

export const toStockGroup = (availability) => (availability === LIMITED_STOCK ? "in_stock" : availability);
