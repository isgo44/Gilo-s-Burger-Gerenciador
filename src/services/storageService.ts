/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Ingredient, FinishedProduct, Sale } from '../types';
import { db } from '../lib/firebase';
import { collection, doc, getDocs, setDoc, deleteDoc, writeBatch, query, orderBy } from 'firebase/firestore';

export const storageService = {
  async getIngredients(userId: string): Promise<Ingredient[]> {
    const q = query(collection(db, `users/${userId}/ingredients`), orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Ingredient);
  },

  async saveIngredient(userId: string, ingredient: Ingredient): Promise<void> {
    await setDoc(doc(db, `users/${userId}/ingredients`, ingredient.id), ingredient);
  },

  async saveIngredients(userId: string, ingredients: Ingredient[]): Promise<void> {
    const batch = writeBatch(db);
    ingredients.forEach(ing => {
      const ref = doc(db, `users/${userId}/ingredients`, ing.id);
      batch.set(ref, ing);
    });
    await batch.commit();
  },

  async deleteIngredient(userId: string, id: string): Promise<void> {
    await deleteDoc(doc(db, `users/${userId}/ingredients`, id));
  },

  async getProducts(userId: string): Promise<FinishedProduct[]> {
    const q = query(collection(db, `users/${userId}/products`));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as FinishedProduct);
  },

  async saveProduct(userId: string, product: FinishedProduct): Promise<void> {
    await setDoc(doc(db, `users/${userId}/products`, product.id), product);
  },

  async saveProducts(userId: string, products: FinishedProduct[]): Promise<void> {
    const batch = writeBatch(db);
    products.forEach(p => {
      const ref = doc(db, `users/${userId}/products`, p.id);
      batch.set(ref, p);
    });
    await batch.commit();
  },

  async deleteProduct(userId: string, id: string): Promise<void> {
    await deleteDoc(doc(db, `users/${userId}/products`, id));
  },

  async getSales(userId: string): Promise<Sale[]> {
    const q = query(collection(db, `users/${userId}/sales`), orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Sale);
  },

  async saveSale(userId: string, sale: Sale): Promise<void> {
    await setDoc(doc(db, `users/${userId}/sales`, sale.id), sale);
  },

  async deleteSales(userId: string): Promise<void> {
    const q = query(collection(db, `users/${userId}/sales`));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    await batch.commit();
  }
};
