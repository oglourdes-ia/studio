'use client';

import { useState } from 'react';
import type { Category, Project, Supplier, ProjectSupplier } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Plus, Trash2, Edit, ChevronRight, FolderKanban } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '../ui/scroll-area';
import { Textarea } from '../ui/textarea';
import { format } from 'date-fns';
import { useLocale } from '@/lib/i18n/locale-provider';

interface ProjectsViewProps {
  projects: Project[];
  suppliers: Supplier[];
  categories: Category[];
  onAddProject: (project: Project) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
}

export default function ProjectsView({ projects, suppliers, categories, onAddProject, onUpdateProject, onDeleteProject }: ProjectsViewProps) {
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isAddSupplierDialogOpen, setIsAddSupplierDialogOpen] = useState(false);
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const { t } = useLocale();
  
  const handleAddProject = () => {
    if (newProjectName.trim()) {
      onAddProject({
        id: Date.now().toString(),
        name: newProjectName.trim(),
        suppliers: [],
      });
      setNewProjectName('');
      setIsProjectFormOpen(false);
    }
  };
  
  const handleAddSuppliersToProject = () => {
    if (selectedProject && selectedSuppliers.length > 0) {
      const newProjectSuppliers: ProjectSupplier[] = selectedSuppliers.map(id => ({
        supplierId: id,
        date: new Date().toISOString(),
        observations: ''
      }));
      const updatedProject = {
        ...selectedProject,
        suppliers: [...selectedProject.suppliers, ...newProjectSuppliers]
      };
      onUpdateProject(updatedProject);
      setSelectedProject(updatedProject);
    }
    setIsAddSupplierDialogOpen(false);
    setSelectedSuppliers([]);
  };
  
  const handleUpdateProjectSupplier = (supplierId: string, newDate: string, newObservations: string) => {
    if (selectedProject) {
      const updatedProject = {
        ...selectedProject,
        suppliers: selectedProject.suppliers.map(ps => 
          ps.supplierId === supplierId ? { ...ps, date: newDate, observations: newObservations } : ps
        ),
      };
      onUpdateProject(updatedProject);
      setSelectedProject(updatedProject);
    }
  };

  const handleRemoveSupplierFromProject = (supplierId: string) => {
    if (selectedProject) {
      const updatedProject = {
        ...selectedProject,
        suppliers: selectedProject.suppliers.filter(ps => ps.supplierId !== supplierId),
      };
      onUpdateProject(updatedProject);
      setSelectedProject(updatedProject);
    }
  }

  const getSupplierInfo = (supplierId: string) => suppliers.find(s => s.id === supplierId);
  const getCategoryInfo = (categoryId: string) => categories.find(c => c.id === categoryId);

  const suppliersByCategory = (projectSuppliers: ProjectSupplier[]) => {
    const grouped: { [key: string]: Supplier[] } = {};
    projectSuppliers.forEach(ps => {
      const supplier = getSupplierInfo(ps.supplierId);
      if (supplier) {
        if (supplier.categories.length > 0) {
          supplier.categories.forEach(catId => {
            if (!grouped[catId]) grouped[catId] = [];
            if(!grouped[catId].some(s => s.id === supplier.id)) {
              grouped[catId].push(supplier);
            }
          });
        } else {
          if (!grouped['uncategorized']) grouped['uncategorized'] = [];
          if(!grouped['uncategorized'].some(s => s.id === supplier.id)) {
            grouped['uncategorized'].push(supplier);
          }
        }
      }
    });
    return grouped;
  };

  if (selectedProject) {
    const groupedSuppliers = suppliersByCategory(selectedProject.suppliers);
    return (
      <Card>
        <CardHeader>
          <Button variant="ghost" onClick={() => setSelectedProject(null)} className="h-auto p-0 mb-2 w-min">
             {t('backToProjects')}
          </Button>
          <CardTitle>{selectedProject.name}</CardTitle>
          <CardDescription>{t('manageProjectSuppliers')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog open={isAddSupplierDialogOpen} onOpenChange={setIsAddSupplierDialogOpen}>
            <DialogTrigger asChild>
              <Button className="mb-4 bg-accent text-accent-foreground hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" /> {t('addSuppliers')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{t('addSuppliersToProject')}</DialogTitle>
                <DialogDescription>{t('selectSuppliersToAdd').replace('{projectName}', selectedProject.name)}</DialogDescription>
              </DialogHeader>
              <ScrollArea className="h-72">
                <div className="p-4 space-y-2">
                {suppliers.filter(s => !selectedProject.suppliers.some(ps => ps.supplierId === s.id)).map(supplier => (
                  <div key={supplier.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`supplier-${supplier.id}`}
                      checked={selectedSuppliers.includes(supplier.id)}
                      onChange={e => {
                        if (e.target.checked) {
                          setSelectedSuppliers(prev => [...prev, supplier.id]);
                        } else {
                          setSelectedSuppliers(prev => prev.filter(id => id !== supplier.id));
                        }
                      }}
                    />
                    <Label htmlFor={`supplier-${supplier.id}`}>{supplier.companyName}</Label>
                  </div>
                ))}
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddSupplierDialogOpen(false)}>{t('cancel')}</Button>
                <Button onClick={handleAddSuppliersToProject} disabled={selectedSuppliers.length === 0} className="bg-accent text-accent-foreground hover:bg-accent/90">{t('addSelected')}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Accordion type="multiple" defaultValue={Object.keys(groupedSuppliers)} className="w-full">
            {Object.entries(groupedSuppliers).map(([catId, supList]) => (
              <AccordionItem value={catId} key={catId}>
                <AccordionTrigger>{getCategoryInfo(catId)?.name || t('uncategorized')}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2">
                  {supList.map(supplier => {
                    const projectSupplier = selectedProject.suppliers.find(ps => ps.supplierId === supplier.id);
                    if (!projectSupplier) return null;
                    return (
                        <EditableSupplierCard 
                          key={supplier.id}
                          supplier={supplier}
                          projectSupplier={projectSupplier}
                          onUpdate={handleUpdateProjectSupplier}
                          onRemove={handleRemoveSupplierFromProject}
                        />
                    );
                  })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          {selectedProject.suppliers.length === 0 && <p className="text-muted-foreground text-center mt-4">{t('noSuppliersInProject')}</p>}
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('projectList')}</h2>
        <Dialog open={isProjectFormOpen} onOpenChange={setIsProjectFormOpen}>
            <DialogTrigger asChild>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" /> {t('createProject')}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                <DialogTitle>{t('createNewProject')}</DialogTitle>
                <DialogDescription>{t('newProjectDescription')}</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">{t('name')}</Label>
                    <Input id="name" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} className="col-span-3" />
                </div>
                </div>
                <DialogFooter>
                <Button onClick={handleAddProject} className="bg-accent text-accent-foreground hover:bg-accent/90">{t('create')}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map(project => (
          <Card key={project.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-medium flex items-center gap-2"><FolderKanban className="h-5 w-5 text-primary"/>{project.name}</CardTitle>
               <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="h-4 w-4"/>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>{t('areYouSure')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('deleteProjectWarning').replace('{projectName}', project.name)}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDeleteProject(project.id)} variant="destructive">{t('delete')}</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{project.suppliers.length} {t('suppliers')}</p>
            </CardContent>
            <CardFooter>
               <Button variant="outline" className="w-full" onClick={() => setSelectedProject(project)}>
                {t('viewDetails')} <ChevronRight className="ml-2 h-4 w-4"/>
               </Button>
            </CardFooter>
          </Card>
        ))}
        {projects.length === 0 && <p className="col-span-full text-center text-muted-foreground py-8">{t('noProjectsCreated')}</p>}
      </div>
    </div>
  );
}


function EditableSupplierCard({
  supplier,
  projectSupplier,
  onUpdate,
  onRemove,
}: {
  supplier: Supplier;
  projectSupplier: ProjectSupplier;
  onUpdate: (supplierId: string, newDate: string, newObservations: string) => void;
  onRemove: (supplierId: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [date, setDate] = useState(projectSupplier.date ? format(new Date(projectSupplier.date), 'yyyy-MM-dd') : '');
  const [observations, setObservations] = useState(projectSupplier.observations);
  const { t } = useLocale();

  const handleSave = () => {
    onUpdate(supplier.id, new Date(date).toISOString(), observations);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDate(projectSupplier.date ? format(new Date(projectSupplier.date), 'yyyy-MM-dd') : '');
    setObservations(projectSupplier.observations);
    setIsEditing(false);
  }

  return (
    <Card className="bg-card/50">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <h4 className="font-semibold">{supplier.companyName}</h4>
          <p className="text-sm text-muted-foreground">{supplier.province}</p>
        </div>
        <div className="flex items-center gap-1">
          {!isEditing && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsEditing(true)}><Edit className="h-4 w-4"/></Button>}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="h-4 w-4"/>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>{t('removeSupplierFromProjectTitle')}</AlertDialogTitle>
                <AlertDialogDescription>{t('removeSupplierFromProjectDescription').replace('{supplierName}', supplier.companyName)}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={() => onRemove(supplier.id)} variant="destructive">{t('remove')}</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isEditing ? (
          <div className="space-y-4">
             <div>
                <Label htmlFor={`date-${supplier.id}`}>{t('date')}</Label>
                <Input id={`date-${supplier.id}`} type="date" value={date} onChange={e => setDate(e.target.value)} />
             </div>
             <div>
                <Label htmlFor={`obs-${supplier.id}`}>{t('observations')}</Label>
                <Textarea id={`obs-${supplier.id}`} value={observations} onChange={e => setObservations(e.target.value)} placeholder={t('projectSpecificObservations')}/>
             </div>
             <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={handleCancel}>{t('cancel')}</Button>
                <Button onClick={handleSave} className="bg-accent text-accent-foreground hover:bg-accent/90">{t('save')}</Button>
             </div>
          </div>
        ) : (
          <div>
            <p className="text-sm"><strong className="text-muted-foreground">{t('date')}:</strong> {projectSupplier.date ? format(new Date(projectSupplier.date), 'PPP') : t('na')}</p>
            <p className="text-sm mt-1"><strong className="text-muted-foreground">{t('observations')}:</strong> {projectSupplier.observations || <span className="text-muted-foreground/70">{t('none')}</span>}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
