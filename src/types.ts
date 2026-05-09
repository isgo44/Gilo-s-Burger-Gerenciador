/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UnitType = 'UN' | 'KG' | 'L';

export type IngredientStatus = 'in_stock' | 'running_out' | 'out_of_stock';

export interface Ingredient {
  id: string;
  name: string;
  totalPrice: number;
  totalQuantity: number;
  currentQuantity: number;
  unitPrice: number;
  unitType: UnitType;
  status: IngredientStatus;
  updatedAt: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface FormulationItem {
  ingredientId: string;
  amount: number; // In the ingredient's unitType
}

export interface FinishedProduct {
  id: string;
  name: string;
  items: FormulationItem[];
  sellingPrice: number;
  profitMargin: number; // Target percentage
  costPrice: number;
  updatedAt: number;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  totalAmount: number;
  ingredientsDeducted: {
    ingredientId: string;
    amount: number;
  }[];
  timestamp: number;
}
