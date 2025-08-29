'use client';

import * as React from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Sparkles, Loader2, X } from 'lucide-react';
import type { Category, Supplier } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { getCategorySuggestions } from '@/lib/actions';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLocale } from '@/lib/i18n/locale-provider';

const supplierFormSchema = z.object({
  companyName: z.string().min(2, { message: 'Company name must be at least 2 characters.' }),
  contactPersons: z.array(z.string().min(2)).max(4),
  contactPhoneNumbers: z.array(z.string()).max(4),
  emails: z.array(z.string().email()).max(4),
  province: z.string().min(2),
  observations: z.string().optional(),
  categories: z.array(z.string()).optional(),
});

type SupplierFormValues = z.infer<typeof supplierFormSchema>;

interface SupplierFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  supplierToEdit?: Supplier;
  onAddSupplier: (supplier: Supplier) => void;
  onUpdateSupplier: (supplier: Supplier) => void;
  allCategories: Category[];
}

export function SupplierForm({ isOpen, onOpenChange, supplierToEdit, onAddSupplier, onUpdateSupplier, allCategories }: SupplierFormProps) {
  const { toast } = useToast();
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const [suggestedCategories, setSuggestedCategories] = React.useState<string[]>([]);
  const { t } = useLocale();
  
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: supplierToEdit
      ? {
          companyName: supplierToEdit.companyName,
          contactPersons: supplierToEdit.contactPersons,
          contactPhoneNumbers: supplierToEdit.contactPhoneNumbers,
          emails: supplierToEdit.emails,
          province: supplierToEdit.province,
          observations: supplierToEdit.observations,
          categories: supplierToEdit.categories,
        }
      : {
          companyName: '',
          contactPersons: [''],
          contactPhoneNumbers: [''],
          emails: [''],
          province: '',
          observations: '',
          categories: [],
        },
  });
  
  const { fields: contactPersons, append: appendPerson, remove: removePerson } = useFieldArray({ control: form.control, name: 'contactPersons' });
  const { fields: phoneNumbers, append: appendPhone, remove: removePhone } = useFieldArray({ control: form.control, name: 'contactPhoneNumbers' });
  const { fields: emails, append: appendEmail, remove: removeEmail } = useFieldArray({ control: form.control, name: 'emails' });

  React.useEffect(() => {
    form.reset(supplierToEdit
      ? {
          companyName: supplierToEdit.companyName,
          contactPersons: supplierToEdit.contactPersons,
          contactPhoneNumbers: supplierToEdit.contactPhoneNumbers,
          emails: supplierToEdit.emails,
          province: supplierToEdit.province,
          observations: supplierToEdit.observations,
          categories: supplierToEdit.categories,
        }
      : {
          companyName: '',
          contactPersons: [''],
          contactPhoneNumbers: [''],
          emails: [''],
          province: '',
          observations: '',
          categories: [],
        }
    );
    setSuggestedCategories([]);
  }, [supplierToEdit, form, isOpen]);

  const handleSuggestCategories = async () => {
    setIsSuggesting(true);
    const formData = form.getValues();
    const result = await getCategorySuggestions({
      ...formData,
      observations: formData.observations || '',
    });
    setSuggestedCategories(result.suggestedCategories);
    setIsSuggesting(false);
  };
  
  const addSuggestedCategory = (categoryName: string) => {
    const existingCategory = allCategories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
    const currentCategories = form.getValues('categories') || [];
    if (existingCategory && !currentCategories.includes(existingCategory.id)) {
      form.setValue('categories', [...currentCategories, existingCategory.id], { shouldValidate: true });
    }
    setSuggestedCategories(prev => prev.filter(c => c !== categoryName));
  }

  const onSubmit = (data: SupplierFormValues) => {
    try {
      if (supplierToEdit) {
        onUpdateSupplier({ ...supplierToEdit, ...data });
        toast({ title: 'Success', description: 'Supplier updated successfully.' });
      } else {
        onAddSupplier({
          id: Date.now().toString(),
          date: new Date().toISOString(),
          ...data,
          categories: data.categories || []
        });
        toast({ title: 'Success', description: 'Supplier added successfully.' });
      }
      onOpenChange(false);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong.' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{supplierToEdit ? t('editSupplier') : t('addSupplier')}</DialogTitle>
          <DialogDescription>
            {supplierToEdit ? t('editSupplierDescription') : t('addSupplierDescription')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-1">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('companyName')}</FormLabel>
                  <FormControl><Input placeholder={t('companyNamePlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {[{label: t('contactPersons'), name: 'contactPersons', fields: contactPersons, append: appendPerson, remove: removePerson},
              {label: t('phoneNumbers'), name: 'contactPhoneNumbers', fields: phoneNumbers, append: appendPhone, remove: removePhone},
              {label: t('emails'), name: 'emails', fields: emails, append: appendEmail, remove: removeEmail},
             ].map(group => (
              <div key={group.name} className="space-y-2">
                <FormLabel>{group.label}</FormLabel>
                 {group.fields.map((field, index) => (
                    <FormField
                      key={field.id}
                      control={form.control}
                      name={`${group.name}.${index}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center gap-2">
                            <FormControl><Input {...field} /></FormControl>
                            <Button type="button" variant="ghost" size="icon" onClick={() => group.remove(index)} disabled={group.fields.length <= 1}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                 <Button type="button" variant="outline" size="sm" onClick={() => group.append('')} disabled={group.fields.length >= 4}>
                    <Plus className="mr-2 h-4 w-4" /> {t('add')}
                </Button>
              </div>
            ))}
            
            <FormField
              control={form.control}
              name="province"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('province')}</FormLabel>
                  <FormControl><Input placeholder={t('provincePlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="observations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('observations')}</FormLabel>
                  <FormControl><Textarea placeholder={t('observationsPlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="categories"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t('categories')}</FormLabel>
                   <div className="flex items-start gap-2">
                     <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              'w-full justify-between',
                              !field.value?.length && 'text-muted-foreground'
                            )}
                          >
                            {t('selectCategories')}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                          <Command>
                            <CommandInput placeholder={t('searchCategories')} />
                            <CommandEmpty>{t('noCategoryFound')}</CommandEmpty>
                            <CommandGroup>
                              {allCategories.map(category => (
                                <CommandItem
                                  key={category.id}
                                  onSelect={() => {
                                    const currentValues = field.value || [];
                                    const newValues = currentValues.includes(category.id)
                                      ? currentValues.filter(id => id !== category.id)
                                      : [...currentValues, category.id];
                                    form.setValue('categories', newValues, { shouldValidate: true });
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4',
                                      field.value?.includes(category.id) ? 'opacity-100' : 'opacity-0'
                                    )}
                                  />
                                  {category.name}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <Button type="button" variant="outline" onClick={handleSuggestCategories} disabled={isSuggesting}>
                        {isSuggesting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="mr-2 h-4 w-4 text-primary" />
                        )}
                        {t('suggest')}
                      </Button>
                   </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {field.value?.map(catId => (
                      <Badge key={catId} variant="secondary" className="flex items-center gap-1">
                        {allCategories.find(c => c.id === catId)?.name}
                        <button
                          type="button"
                          className="rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                          onClick={() => form.setValue('categories', field.value?.filter(id => id !== catId), { shouldValidate: true })}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                   {suggestedCategories.length > 0 && (
                    <div className="mt-2 p-2 border rounded-md bg-muted/50">
                        <p className="text-sm font-medium mb-2">{t('aiSuggestions')}</p>
                        <div className="flex flex-wrap gap-2">
                            {suggestedCategories.map((catName, i) => (
                                <Button type="button" key={`${catName}-${i}`} size="sm" variant="outline" className="bg-background" onClick={() => addSuggestedCategory(catName)}>
                                    <Plus className="mr-2 h-3 w-3" /> {catName}
                                </Button>
                            ))}
                        </div>
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t('cancel')}</Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90">
                {supplierToEdit ? t('saveChanges') : t('addSupplier')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
