'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, List } from 'lucide-react';
import type { Category } from '@/lib/data';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { useLocale } from '@/lib/i18n/locale-provider';

interface CategoryManagerProps {
  categories: Category[];
  onAddCategory: (category: Category) => void;
  onDeleteCategory: (categoryId: string) => void;
}

export default function CategoryManager({ categories, onAddCategory, onDeleteCategory }: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const { t } = useLocale();

  const handleAddCategory = () => {
    if (newCategoryName.trim()) {
      onAddCategory({
        id: Date.now().toString(),
        name: newCategoryName.trim(),
      });
      setNewCategoryName('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t('manageCategories')}</CardTitle>
          <CardDescription>{t('manageCategoriesDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <Input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={t('newCategoryPlaceholder')}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <Button onClick={handleAddCategory} className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Plus className="mr-2 h-4 w-4" /> {t('add')}
            </Button>
          </div>

          <div className="space-y-3">
            {categories.length > 0 ? (
              categories
                .slice() // Create a shallow copy to avoid mutating props
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((category) => (
                  <div key={category.id} className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex items-center gap-3">
                      <List className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{t('areYouSure')}</AlertDialogTitle>
                          <AlertDialogDescription>
                            {t('deleteCategoryWarning', `This will permanently delete the "${category.name}" category and remove it from all suppliers. This action cannot be undone.`).replace('{categoryName}', category.name)}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                          <AlertDialogAction onClick={() => onDeleteCategory(category.id)} variant="destructive">
                            {t('delete')}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))
            ) : (
              <p className="text-center text-muted-foreground py-4">{t('noCategoriesFound')}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
