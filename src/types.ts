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
  unitPrice: number;
  unitType: UnitType;
  status: IngredientStatus;
  updatedAt: number;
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
