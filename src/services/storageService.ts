/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Ingredient, FinishedProduct } from '../types';

const INGREDIENTS_KEY = 'gilos_ingredients';
const PRODUCTS_KEY = 'gilos_products';

export const storageService = {
  async getIngredients(): Promise<Ingredient[]> {
    const data = localStorage.getItem(INGREDIENTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveIngredients(ingredients: Ingredient[]): Promise<void> {
    localStorage.setItem(INGREDIENTS_KEY, JSON.stringify(ingredients));
  },

  async getProducts(): Promise<FinishedProduct[]> {
    const data = localStorage.getItem(PRODUCTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  async saveProducts(products: FinishedProduct[]): Promise<void> {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  },
};
