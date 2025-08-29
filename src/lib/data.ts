export interface Category {
  id: string;
  name: string;
}

export interface Supplier {
  id: string;
  companyName: string;
  contactPersons: string[];
  contactPhoneNumbers: string[];
  emails: string[];
  province: string;
  date: string; // ISO date string
  observations: string;
  categories: string[]; // Array of category IDs
}

export interface ProjectSupplier {
  supplierId: string;
  observations: string;
  date: string; // ISO date string
}

export interface Project {
  id: string;
  name: string;
  suppliers: ProjectSupplier[];
}

export const initialCategories: Category[] = [
  { id: '1', name: 'IT Hardware' },
  { id: '2', name: 'Office Supplies' },
  { id: '3', name: 'Marketing Services' },
  { id: '4', name: 'Consulting' },
  { id: '5', name: 'Logistics' },
];

export const initialSuppliers: Supplier[] = [
  {
    id: 'sup1',
    companyName: 'Tech Solutions Inc.',
    contactPersons: ['John Doe'],
    contactPhoneNumbers: ['123-456-7890'],
    emails: ['john.doe@techsolutions.com'],
    province: 'California',
    date: new Date('2023-01-15').toISOString(),
    observations: 'Reliable hardware supplier.',
    categories: ['1'],
  },
  {
    id: 'sup2',
    companyName: 'Creative Minds Agency',
    contactPersons: ['Jane Smith', 'Peter Jones'],
    contactPhoneNumbers: ['098-765-4321', '098-765-4322'],
    emails: ['jane.smith@creativeminds.com', 'peter.jones@creativeminds.com'],
    province: 'New York',
    date: new Date('2023-03-20').toISOString(),
    observations: 'Award-winning design team.',
    categories: ['3'],
  },
  {
    id: 'sup3',
    companyName: 'Paper & More',
    contactPersons: ['Emily White'],
    contactPhoneNumbers: ['555-555-5555'],
    emails: ['emily.w@paperandmore.biz'],
    province: 'Texas',
    date: new Date('2023-05-10').toISOString(),
    observations: 'Bulk discounts available.',
    categories: ['2'],
  },
  {
    id: 'sup4',
    companyName: 'Global Logistics',
    contactPersons: ['Michael Brown'],
    contactPhoneNumbers: ['111-222-3333'],
    emails: ['mbrown@globallogistics.net'],
    province: 'Florida',
    date: new Date('2023-02-28').toISOString(),
    observations: 'Specializes in international shipping.',
    categories: ['5', '4'],
  },
];

export const initialProjects: Project[] = [
    {
        id: 'proj1',
        name: 'Office Renovation Q3',
        suppliers: [
            { supplierId: 'sup3', observations: 'Need to order new stationery by August.', date: new Date('2023-07-01').toISOString() },
            { supplierId: 'sup1', observations: 'New server racks and monitors required.', date: new Date('2023-07-05').toISOString() },
        ]
    },
    {
        id: 'proj2',
        name: 'Product Launch Campaign',
        suppliers: [
            { supplierId: 'sup2', observations: 'Responsible for all digital marketing assets.', date: new Date('2023-06-15').toISOString() },
        ]
    }
];
