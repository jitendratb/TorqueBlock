export const LIMITED_STOCK = "Limited_stock";

export const toStockGroup = (availability) => (availability === LIMITED_STOCK ? "in_stock" : availability);

export const AVAILABILITY_LABELS = {
    in_stock: "In Stock",
    [LIMITED_STOCK]: "Limited Stock",
    backorder: "Restocking Soon",
    preorder: "Pre-order",
    out_of_stock: "Out of Stock",
};

export const availabilityLabel = (availability) => AVAILABILITY_LABELS[availability] || AVAILABILITY_LABELS.out_of_stock;
