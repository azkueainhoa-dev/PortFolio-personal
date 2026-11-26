export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  category: 'Educación' | 'Acción Social' | 'Administración y Servicios';
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  year: string;
}

export const PROFILE = {
  fullName: 'Ainhoa Azkue Odriozola',
  shortName: 'Ainhoa Azkue',
  headlineRole: 'Auxiliar Administrativo',
  postalCode: '20800',
  city: 'Zarautz',
  phoneDisplay: '620121104',
  phoneHref: '+34620121104',
  email: 'azkueainhoa@gmail.com',
  contactFormRecipient: 'azkueainhoa@gmail.com',
  portraitSrc: '/src/assets/images/ainhoa_azkue_foto.jpg',
  officeImage: '/src/assets/images/oficina_administrativa_vacia_1795684139808.jpg',
  cvPdfPath: '/assets/aistudio/cv_ainhoa_azkue_odriozola_1dc165a0.pdf',
  languages: ['Euskera EGA', 'Inglés nivel básico'],
  otherDetails: ['Discapacidad', 'Vehículo'],
};

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-gobierno-vasco',
    role: 'Educadora infantil',
    organization: 'Centros educativos Gobierno Vasco',
    location: 'Gipuzkoa',
    period: '2021 – actualidad',
    category: 'Educación',
  },
  {
    id: 'exp-larramendi',
    role: 'Educadora infantil',
    organization: 'Centro educativo Larramendi',
    location: 'Donostia',
    period: '2018 – 2020',
    category: 'Educación',
  },
  {
    id: 'exp-san-juan',
    role: 'Dinamizadora',
    organization: 'Centro San Juan',
    location: 'Zumaia',
    period: '2018 – 2019 (verano)',
    category: 'Acción Social',
  },
  {
    id: 'exp-horbel',
    role: 'Técnico en protección infantil',
    organization: 'Horbel',
    location: 'Donostia',
    period: '2017 – 2018',
    category: 'Acción Social',
  },
  {
    id: 'exp-jesusen-bihotza',
    role: 'Recepcionista',
    organization: 'Centro Jesusen bihotza',
    location: 'Rentería',
    period: '2017',
    category: 'Administración y Servicios',
  },
  {
    id: 'exp-kolore-guztiak',
    role: 'Educadora social',
    organization: 'Asociación Kolore Guztiak',
    location: 'Donostia',
    period: '2009 – 2017',
    category: 'Acción Social',
  },
  {
    id: 'exp-ostargi',
    role: 'Educadora social',
    organization: 'Asociación Ostargi',
    location: 'Zarautz y Zumaia',
    period: '2002 – 2009',
    category: 'Acción Social',
  },
  {
    id: 'exp-consorcio-aguas',
    role: 'Operaria (lectura contadores de agua)',
    organization: 'Consorcio de Aguas',
    location: 'Eibar',
    period: '2001 – 2002',
    category: 'Administración y Servicios',
  },
  {
    id: 'exp-gure-etxea',
    role: 'Auxiliar de geriatría',
    organization: 'Centro Gure etxea',
    location: 'Barcelona',
    period: '1999 - 2000',
    category: 'Acción Social',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'edu-infantil',
    degree: 'Técnico superior en educación infantil',
    institution: 'Instituto Easo',
    location: 'Donostia',
    year: '2015',
  },
  {
    id: 'edu-psicologia',
    degree: 'Licenciada en psicología',
    institution: 'UPV',
    location: 'Donostia',
    year: '1998',
  },
];

export const DIGITAL_SKILLS: string[] = [
  'Windows 11 (correo, documentos, nube, videollamadas)',
  'Microsoft 365 (Excel, Word, Outlook, PowerPoint)',
  'Paint – nivel intermedio',
];

export const WORK_COMPETENCIES: { index: string; title: string }[] = [
  { index: '01', title: 'Habilidades comunicativas para tratar con las personas' },
  { index: '02', title: 'Elaboración y redacción de informes' },
  { index: '03', title: 'Ordenar documentos y tareas a realizar' },
  { index: '04', title: 'Planificar la agenda de actividades propia y la de l@s usuari@s' },
  { index: '05', title: 'Coordinarse con otros profesionales' },
  { index: '06', title: 'Llevar a cabo actividades sociosanitarias y culturales' },
];
