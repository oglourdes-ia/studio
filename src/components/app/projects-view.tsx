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
             &larr; Back to Projects
          </Button>
          <CardTitle>{selectedProject.name}</CardTitle>
          <CardDescription>Manage the suppliers for this project.</CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog open={isAddSupplierDialogOpen} onOpenChange={setIsAddSupplierDialogOpen}>
            <DialogTrigger asChild>
              <Button className="mb-4 bg-accent text-accent-foreground hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" /> Add Suppliers
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Suppliers to Project</DialogTitle>
                <DialogDescription>Select suppliers to add to "{selectedProject.name}".</DialogDescription>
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
                <Button variant="outline" onClick={() => setIsAddSupplierDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddSuppliersToProject} disabled={selectedSuppliers.length === 0} className="bg-accent text-accent-foreground hover:bg-accent/90">Add Selected</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Accordion type="multiple" defaultValue={Object.keys(groupedSuppliers)} className="w-full">
            {Object.entries(groupedSuppliers).map(([catId, supList]) => (
              <AccordionItem value={catId} key={catId}>
                <AccordionTrigger>{getCategoryInfo(catId)?.name || 'Uncategorized'}</AccordionTrigger>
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
          {selectedProject.suppliers.length === 0 && <p className="text-muted-foreground text-center mt-4">No suppliers added to this project yet.</p>}
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight">Project List</h2>
        <Dialog open={isProjectFormOpen} onOpenChange={setIsProjectFormOpen}>
            <DialogTrigger asChild>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Plus className="mr-2 h-4 w-4" /> Create Project
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogDescription>Give your new project a name to get started.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Name</Label>
                    <Input id="name" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} className="col-span-3" />
                </div>
                </div>
                <DialogFooter>
                <Button onClick={handleAddProject} className="bg-accent text-accent-foreground hover:bg-accent/90">Create</Button>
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
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>This action will permanently delete the project "{project.name}".</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDeleteProject(project.id)} variant="destructive">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                </AlertDialog>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{project.suppliers.length} supplier(s)</p>
            </CardContent>
            <CardFooter>
               <Button variant="outline" className="w-full" onClick={() => setSelectedProject(project)}>
                View Details <ChevronRight className="ml-2 h-4 w-4"/>
               </Button>
            </CardFooter>
          </Card>
        ))}
        {projects.length === 0 && <p className="col-span-full text-center text-muted-foreground py-8">No projects created yet.</p>}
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
                <AlertDialogTitle>Remove Supplier?</AlertDialogTitle>
                <AlertDialogDescription>Are you sure you want to remove "{supplier.companyName}" from this project?</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onRemove(supplier.id)} variant="destructive">Remove</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isEditing ? (
          <div className="space-y-4">
             <div>
                <Label htmlFor={`date-${supplier.id}`}>Date</Label>
                <Input id={`date-${supplier.id}`} type="date" value={date} onChange={e => setDate(e.target.value)} />
             </div>
             <div>
                <Label htmlFor={`obs-${supplier.id}`}>Observations</Label>
                <Textarea id={`obs-${supplier.id}`} value={observations} onChange={e => setObservations(e.target.value)} placeholder="Project-specific observations"/>
             </div>
             <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={handleCancel}>Cancel</Button>
                <Button onClick={handleSave} className="bg-accent text-accent-foreground hover:bg-accent/90">Save</Button>
             </div>
          </div>
        ) : (
          <div>
            <p className="text-sm"><strong className="text-muted-foreground">Date:</strong> {projectSupplier.date ? format(new Date(projectSupplier.date), 'PPP') : 'N/A'}</p>
            <p className="text-sm mt-1"><strong className="text-muted-foreground">Observations:</strong> {projectSupplier.observations || <span className="text-muted-foreground/70">None</span>}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
