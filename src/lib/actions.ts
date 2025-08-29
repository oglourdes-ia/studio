'use server';

import { suggestSupplierCategories, type SuggestSupplierCategoriesInput } from '@/ai/flows/suggest-supplier-categories';

export async function getCategorySuggestions(input: SuggestSupplierCategoriesInput) {
  try {
    const result = await suggestSupplierCategories(input);
    return result;
  } catch (error) {
    console.error('Error fetching category suggestions:', error);
    return { suggestedCategories: [] };
  }
}
