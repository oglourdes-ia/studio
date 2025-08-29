'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Search, Edit, Trash2, ChevronsUpDown } from 'lucide-react';
import type { Category, Supplier } from '@/lib/data';
import { SupplierForm } from './supplier-form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { format } from 'date-fns';
import { useLocale } from '@/lib/i18n/locale-provider';

interface SupplierListProps {
  suppliers: Supplier[];
  categories: Category[];
  onAddSupplier: (supplier: Supplier) => void;
  onUpdateSupplier: (supplier: Supplier) => void;
  onDeleteSupplier: (supplierId: string) => void;
  allCategories: Category[];
}

type SortKey = keyof Supplier | 'categoryCount';
type SortDirection = 'asc' | 'desc';

export default function SupplierList({ suppliers, categories, onAddSupplier, onUpdateSupplier, onDeleteSupplier, allCategories }: SupplierListProps) {
  const [filter, setFilter] = React.useState('');
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; direction: SortDirection } | null>({ key: 'companyName', direction: 'asc' });
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [supplierToEdit, setSupplierToEdit] = React.useState<Supplier | undefined>(undefined);
  const [supplierToDelete, setSupplierToDelete] = React.useState<Supplier | undefined>(undefined);
  const { t } = useLocale();

  const getCategoryName = (categoryId: string) => categories.find(c => c.id === categoryId)?.name || t('na');

  const sortedSuppliers = React.useMemo(() => {
    let sortableItems = [...suppliers];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aVal = sortConfig.key === 'categoryCount' ? a.categories.length : a[sortConfig.key as keyof Supplier];
        const bVal = sortConfig.key === 'categoryCount' ? b.categories.length : b[sortConfig.key as keyof Supplier];

        if (aVal < bVal) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aVal > bVal) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [suppliers, sortConfig]);

  const filteredSuppliers = sortedSuppliers.filter(supplier =>
    supplier.companyName.toLowerCase().includes(filter.toLowerCase()) ||
    supplier.province.toLowerCase().includes(filter.toLowerCase()) ||
    supplier.categories.some(catId => getCategoryName(catId).toLowerCase().includes(filter.toLowerCase()))
  );
  
  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const SortableHeader = ({ children, sortKey }: { children: React.ReactNode; sortKey: SortKey }) => (
    <TableHead>
        <Button variant="ghost" onClick={() => handleSort(sortKey)} className="px-2">
            {children}
            <ChevronsUpDown className="ml-2 h-4 w-4" />
        </Button>
    </TableHead>
  );

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('searchSuppliers')}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={() => { setSupplierToEdit(undefined); setIsFormOpen(true); }} className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          {t('addSupplier')}
        </Button>
      </div>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <SortableHeader sortKey="companyName">{t('company')}</SortableHeader>
              <SortableHeader sortKey="province">{t('province')}</SortableHeader>
              <SortableHeader sortKey="categoryCount">{t('categories')}</SortableHeader>
              <SortableHeader sortKey="date">{t('dateAdded')}</SortableHeader>
              <TableHead className="text-right">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSuppliers.length > 0 ? (
              filteredSuppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.companyName}</TableCell>
                  <TableCell>{supplier.province}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {supplier.categories.map(catId => (
                        <Badge key={catId} variant="secondary">{getCategoryName(catId)}</Badge>
                      ))}
                      {supplier.categories.length === 0 && <span className="text-muted-foreground text-xs">{t('na')}</span>}
                    </div>
                  </TableCell>
                  <TableCell>{format(new Date(supplier.date), 'PPP')}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setSupplierToEdit(supplier); setIsFormOpen(true); }}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>{t('edit')}</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setSupplierToDelete(supplier)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>{t('delete')}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  {t('noResultsFound')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <SupplierForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        supplierToEdit={supplierToEdit}
        onAddSupplier={onAddSupplier}
        onUpdateSupplier={onUpdateSupplier}
        allCategories={allCategories}
      />
      
       <AlertDialog open={!!supplierToDelete} onOpenChange={(open) => !open && setSupplierToDelete(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('areYouAbsolutelySure')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('deleteSupplierWarning').replace('{supplierName}', supplierToDelete?.companyName || '')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSupplierToDelete(undefined)}>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if(supplierToDelete) {
                  onDeleteSupplier(supplierToDelete.id);
                  setSupplierToDelete(undefined);
                }
              }}
              variant="destructive"
            >
              {t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
