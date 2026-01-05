export interface Dimensions {
  height?: number;
  width?: number;
  depth?: number;
  unit: "cm" | "in";
}

export interface Weight {
  value?: number;
  unit: "kg" | "lbs";
}
