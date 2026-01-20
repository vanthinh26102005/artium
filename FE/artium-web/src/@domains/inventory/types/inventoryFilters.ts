export type InventoryFilters = {
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "createdAt" | "updatedAt" | "title" | "price" | "status";
  sortOrder?: "ASC" | "DESC";
};

export const DEFAULT_INVENTORY_FILTERS: InventoryFilters = {
  sortBy: "createdAt",
  sortOrder: "DESC",
};
