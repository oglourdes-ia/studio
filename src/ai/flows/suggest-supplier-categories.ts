'use server';

/**
 * @fileOverview Suggests relevant categories for a supplier based on the provided details.
 *
 * - suggestSupplierCategories - A function that suggests categories for a supplier.
 * - SuggestSupplierCategoriesInput - The input type for the suggestSupplierCategories function.
 * - SuggestSupplierCategoriesOutput - The return type for the suggestSupplierCategories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSupplierCategoriesInputSchema = z.object({
  companyName: z.string().describe('The name of the supplier company.'),
  contactPersons: z.array(z.string()).max(4).describe('List of contact persons.'),
  contactPhoneNumbers: z.array(z.string()).max(4).describe('List of contact phone numbers.'),
  emails: z.array(z.string()).max(4).describe('List of contact email addresses.'),
  province: z.string().describe('The province where the supplier is located.'),
  observations: z.string().describe('Any additional observations about the supplier.'),
});
export type SuggestSupplierCategoriesInput = z.infer<typeof SuggestSupplierCategoriesInputSchema>;

const SuggestSupplierCategoriesOutputSchema = z.object({
  suggestedCategories: z.array(z.string()).describe('A list of suggested categories for the supplier.'),
});
export type SuggestSupplierCategoriesOutput = z.infer<typeof SuggestSupplierCategoriesOutputSchema>;

export async function suggestSupplierCategories(input: SuggestSupplierCategoriesInput): Promise<SuggestSupplierCategoriesOutput> {
  return suggestSupplierCategoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSupplierCategoriesPrompt',
  input: {schema: SuggestSupplierCategoriesInputSchema},
  output: {schema: SuggestSupplierCategoriesOutputSchema},
  prompt: `You are an expert in supplier categorization.

  Based on the following supplier details, suggest relevant categories for the supplier. Provide only the category names in a JSON array.

  Company Name: {{{companyName}}}
  Contact Persons: {{#each contactPersons}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Contact Phone Numbers: {{#each contactPhoneNumbers}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Emails: {{#each emails}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Province: {{{province}}}
  Observations: {{{observations}}}
  Categories:`, // No categories input
});

const suggestSupplierCategoriesFlow = ai.defineFlow(
  {
    name: 'suggestSupplierCategoriesFlow',
    inputSchema: SuggestSupplierCategoriesInputSchema,
    outputSchema: SuggestSupplierCategoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
