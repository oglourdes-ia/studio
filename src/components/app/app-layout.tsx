'use client';

import * as React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { initialCategories, initialProjects, initialSuppliers, type Category, type Project, type Supplier } from '@/lib/data';
import { Building2, FolderKanban, List, LogOut, Settings, Languages } from 'lucide-react';
import { Logo } from '@/components/icons';
import SupplierList from './supplier-list';
import CategoryManager from './category-manager';
import ProjectsView from './projects-view';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '../ui/dropdown-menu';
import { useLocale } from '@/lib/i18n/locale-provider';

type View = 'suppliers' | 'categories' | 'projects';

export function AppLayout() {
  const [view, setView] = React.useState<View>('suppliers');
  
  const { t, setLocale, locale } = useLocale();
  // In a real app, this data would come from an API.
  // We use client-side state for this prototype.
  const [suppliers, setSuppliers] = React.useState<Supplier[]>(initialSuppliers);
  const [categories, setCategories] = React.useState<Category[]>(initialCategories.map(c => ({...c, name: t(c.name)})));
  const [projects, setProjects] = React.useState<Project[]>(initialProjects);

  const addSupplier = (supplier: Supplier) => {
    setSuppliers(prev => [...prev, supplier]);
  };

  const updateSupplier = (updatedSupplier: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === updatedSupplier.id ? updatedSupplier : s));
  };

  const deleteSupplier = (supplierId: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== supplierId));
  };

  const addCategory = (category: Category) => {
    setCategories(prev => [...prev, category]);
  };

  const deleteCategory = (categoryId: string) => {
    setCategories(prev => prev.filter(c => c.id !== categoryId));
    // Also remove this category from any suppliers
    setSuppliers(prev => prev.map(s => ({
      ...s,
      categories: s.categories.filter(catId => catId !== categoryId),
    })));
  };

  const addProject = (project: Project) => {
    setProjects(prev => [...prev, project]);
  };

  const updateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  const deleteProject = (projectId: string) => {
    setProjects(prev => prev.filter(p => p.id !== projectId));
  };


  const renderContent = () => {
    switch (view) {
      case 'suppliers':
        return <SupplierList 
          suppliers={suppliers} 
          categories={categories}
          onAddSupplier={addSupplier}
          onUpdateSupplier={updateSupplier}
          onDeleteSupplier={deleteSupplier}
          allCategories={categories}
        />;
      case 'categories':
        return <CategoryManager 
          categories={categories}
          onAddCategory={addCategory}
          onDeleteCategory={deleteCategory}
        />;
      case 'projects':
        return <ProjectsView 
          projects={projects}
          suppliers={suppliers}
          categories={categories}
          onAddProject={addProject}
          onUpdateProject={updateProject}
          onDeleteProject={deleteProject}
        />;
      default:
        return null;
    }
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo className="size-7 text-primary" />
            <h1 className="text-xl font-semibold">Proveedor</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setView('suppliers')}
                isActive={view === 'suppliers'}
                tooltip={t('suppliers')}
              >
                <Building2 />
                <span>{t('suppliers')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setView('categories')}
                isActive={view === 'categories'}
                tooltip={t('categories')}
              >
                <List />
                <span>{t('categories')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setView('projects')}
                isActive={view === 'projects'}
                tooltip={t('projects')}
              >
                <FolderKanban />
                <span>{t('projects')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="justify-start gap-2 w-full px-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="https://picsum.photos/100/100" data-ai-hint="person avatar" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                 <div className="text-left group-data-[collapsible=icon]:hidden">
                  <p className="font-medium text-sm">{t('user')}</p>
                  <p className="text-xs text-muted-foreground">user@email.com</p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mb-2" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                 <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{t('user')}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    user@email.com
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>{t('settings')}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                 <LogOut className="mr-2 h-4 w-4" />
                <span>{t('logOut')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:p-2">
                  <Languages className="h-4 w-4" />
                  <span className="ml-2 group-data-[collapsible=icon]:hidden">{t('language')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuRadioGroup value={locale} onValueChange={(value) => setLocale(value as 'en' | 'es')}>
                  <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="es">Español</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="max-w-full overflow-x-hidden">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-6">
            <SidebarTrigger className="md:hidden" />
            <div className="flex-1">
                <h2 className="text-xl font-semibold capitalize">{t(view)}</h2>
            </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
            {renderContent()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
