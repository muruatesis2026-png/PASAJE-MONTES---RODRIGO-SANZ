import { Amenity, BankDetails, DepartmentId, DepartmentOption, GalleryPhoto, Reservation } from '../types';

export const DEPARTMENTS: DepartmentOption[] = [
  {
    id: 'dpto1',
    name: 'DPTO 1',
    maxGuests: 3,
    label: 'DPTO 1: 3 personas máximo',
  },
  {
    id: 'dpto2',
    name: 'DPTO 2',
    maxGuests: 4,
    label: 'DPTO 2: 4 personas máximo',
  },
];

export const LODGING_INFO = {
  name: 'Pasaje Montes',
  fullName: 'Pasaje Montes - Alojamiento',
  tagline: 'Un descanso camino al lago',
  subtagline: 'Tu lugar para desconectar',
  propertyType: 'Departamentos de residencia temporaria',
  city: 'Cruz del Eje',
  province: 'Córdoba',
  country: 'Argentina',
  address: 'Benito Bracamonte 201',
  fullAddress: 'Benito Bracamonte 201, Cruz del Eje, Córdoba, Argentina',
  phoneDisplay: '3549 52-4627',
  phoneRaw: '5493549524627',
  hostName: 'Rodrigo Sanz',
  email: 'rodrigosanz9@gmail.com',
  baseNightPrice: 45000, // ARS per night (default reference)
  currency: 'ARS',
  currencySymbol: '$',
  maxGuests: 4,
  minStayNights: 1,
  discountThresholdNights: 3,
  discountPercentage: 12, // Bonificación en estadías de 3 o más noches
  depositPercentage: 50, // Seña del 50% por transferencia
  checkInWindow: '14:00hs a 20:00hs',
  checkOutTime: '10:00hs',
  cancellationPolicyDays: 10,
  cancellationText: 'Cancelación por fuerza mayor hasta 10 días antes del inicio de estadía con reintegro total.',
  descriptionShort: 'Con la tranquilidad que necesitás y ambientes amenos para sentirte a gusto, el lugar te invita a un descanso placentero. A minutos del Dique de Cruz del Eje y de la Plaza 25 de Mayo.',
  descriptionLong: 'Con la tranquilidad que necesitás y ambientes amenos para sentirte a gusto, el lugar te invita a un descanso placentero. A minutos del Dique de Cruz del Eje, donde la naturaleza late en cada rincón, y de la Plaza 25 de Mayo, uno de los corazones de la ciudad junto a la emblemática Catedral Virgen del Carmen.',
};

export const BANK_DETAILS: BankDetails = {
  banco: 'Mercado Pago',
  titular: 'Rodrigo Fabian Sanz',
  alias: 'apasajemontes',
  cbu: '0000003100064620823216',
  cuit: '20-38495246-9',
  tipoCuenta: 'Billetera Virtual',
};

export const AMENITIES: Amenity[] = [
  // Cocina
  {
    id: 'vajilla',
    name: 'Vajilla completa',
    description: 'Juegos de platos, cubiertos, vasos, copas y utensilios para cocinar cómodamente.',
    category: 'cocina',
    icon: 'UtensilsCrossed',
  },
  {
    id: 'frigobar',
    name: 'Heladera frigobar',
    description: 'Heladera con congelador para bebidas frías y conservación de alimentos frescos.',
    category: 'cocina',
    icon: 'Refrigerator',
  },
  {
    id: 'microondas',
    name: 'Microondas',
    description: 'Para calentar y preparar comidas de forma rápida y sencilla.',
    category: 'cocina',
    icon: 'Microwave',
  },
  {
    id: 'pava_electrica',
    name: 'Pava eléctrica',
    description: 'Ideal para preparar mate, café y té al instante con control de temperatura.',
    category: 'cocina',
    icon: 'Coffee',
  },
  {
    id: 'tostadora',
    name: 'Tostadora eléctrica',
    description: 'Tostadora para disfrutar desayunos crujientes todos los días.',
    category: 'cocina',
    icon: 'Sandwich',
  },
  {
    id: 'infusiones',
    name: 'Variedad en infusiones',
    description: 'Surtido de cortesía de té, café y saquitos para una cálida bienvenida.',
    category: 'cocina',
    icon: 'CupSoda',
  },

  // Confort
  {
    id: 'calefaccion',
    name: 'Calefacción a Gas Natural',
    description: 'Climatización constante y segura para los días de invierno.',
    category: 'confort',
    icon: 'Flame',
  },
  {
    id: 'aire_acondicionado',
    name: 'Aire acondicionado frío/calor',
    description: 'Equipo split regulable para mantener siempre la temperatura perfecta.',
    category: 'confort',
    icon: 'Wind',
  },
  {
    id: 'termotanque',
    name: 'Termotanque a Gas Natural',
    description: 'Agua caliente ilimitada y continua para baños reconfortantes.',
    category: 'confort',
    icon: 'ShowerHead',
  },
  {
    id: 'blanqueria',
    name: 'Ropa de cama y toallas incluida',
    description: 'Sábanas suaves, frazadas, acolchados y juegos de toallas higienizados.',
    category: 'confort',
    icon: 'BedDouble',
  },

  // Conectividad & Workspace
  {
    id: 'wifi',
    name: 'Wi-Fi de excelente velocidad',
    description: 'Conexión de fibra óptica ideal para streaming, videollamadas y trabajo remoto.',
    category: 'conectividad',
    icon: 'Wifi',
  },
  {
    id: 'smart_tv',
    name: 'Smart TV con streaming',
    description: 'Pantalla inteligente con aplicaciones de entretenimiento instaladas.',
    category: 'conectividad',
    icon: 'Tv',
  },
  {
    id: 'workspace',
    name: 'Escritorio de trabajo funcional',
    description: 'Espacio con mesa confortable, buena luz y tomas eléctricas accesibles.',
    category: 'conectividad',
    icon: 'Laptop',
  },

  // Habitaciones & Espacios
  {
    id: 'dos_ambientes',
    name: '2 ambientes amplios',
    description: 'Distribución funcional que separa zona de descanso de cocina y living.',
    category: 'habitaciones',
    icon: 'Home',
  },
  {
    id: 'patio_interno',
    name: 'Patio interno privado',
    description: 'Sector exterior propio con ventilación e iluminación natural.',
    category: 'habitaciones',
    icon: 'Trees',
  },
  {
    id: 'bano_amenities',
    name: 'Baño con jabón de cuerpo y shampoo',
    description: 'Equipado con artículos de higiene personal para tu comodidad.',
    category: 'habitaciones',
    icon: 'Sparkles',
  },

  // Seguridad y Acceso
  {
    id: 'cochera_cubierta',
    name: 'Cochera cubierta con portón corredizo',
    description: 'Espacio de estacionamiento techado y seguro dentro de la propiedad.',
    category: 'seguridad',
    icon: 'Car',
  },
  {
    id: 'vigilancia_externa',
    name: 'Seguridad por vigilancia externa',
    description: 'Monitoreo preventivo del perímetro para tu total tranquilidad.',
    category: 'seguridad',
    icon: 'ShieldCheck',
  },
];

export interface DepartmentShowcaseItem {
  id: DepartmentId;
  name: string;
  subtitle: string;
  maxGuests: number;
  summary: string;
  highlights: string[];
  coverPhoto: string;
  previewPhotos: { src: string; label: string }[];
}

export const DEPARTMENT_SHOWCASE: DepartmentShowcaseItem[] = [
  {
    id: 'dpto1',
    name: 'DPTO 1',
    subtitle: 'Hasta 3 personas máximo',
    maxGuests: 3,
    summary:
      'Unidad luminosa de 2 ambientes en planta baja con dormitorio amplio, estar-comedor con escritorio, cocina equipada, baño completo, patio interno y cochera cubierta.',
    highlights: [
      'Capacidad máxima: 3 personas',
      'Estar comedor & escritorio funcional',
      'Cocina equipada + infusiones',
      'Cochera cubierta & patio privado',
    ],
    coverPhoto: '/photos/exterior_main_clean.jpg',
    previewPhotos: [
      { src: '/photos/bedroom_clean.jpg', label: 'Dormitorio' },
      { src: '/photos/living_clean.jpg', label: 'Living & TV' },
      { src: '/photos/kitchen_clean.jpg', label: 'Cocina' },
    ],
  },
  {
    id: 'dpto2',
    name: 'DPTO 2',
    subtitle: 'Hasta 4 personas máximo',
    maxGuests: 4,
    summary:
      'Amplio departamento con dormitorio equipado (cama matrimonial + cama individual), sillón cama en el estar-comedor, cocina completa con horno, baño con mampara y cochera cubierta privada.',
    highlights: [
      'Capacidad máxima: 4 personas',
      'Cama matrimonial + individual + sillón cama',
      'Cocina con horno, campana y termotanque',
      'Cochera privada con portón & patio interno',
    ],
    coverPhoto: '/assets/aistudio/Ingreso_y_cochera_7f638618.jpeg',
    previewPhotos: [
      { src: '/assets/aistudio/habitacionfoto2_a9156595.jpeg', label: 'Dormitorio' },
      { src: '/assets/aistudio/cocina_comedor_a32628af.jpeg', label: 'Cocina & Estar' },
      { src: '/assets/aistudio/ba_o_6b40ac71.jpeg', label: 'Baño Completo' },
    ],
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  // DPTO 1 (Fotos existentes)
  {
    id: 'exterior-fachada',
    title: 'Fachada y Acceso Principal',
    description: 'Entrada moderna, cochera cubierta y portal de acceso en Benito Bracamonte 201.',
    category: 'exterior',
    department: 'dpto1',
    imageUrl: '/photos/exterior_main_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'dormitorio-principal',
    title: 'Dormitorio Amplio y Acogedor',
    description: 'Dormitorio luminoso equipado con blanquería completa y climatización para hasta 3 huéspedes.',
    category: 'dormitorio',
    department: 'dpto1',
    imageUrl: '/photos/bedroom_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'living-comedor',
    title: 'Estar Comedor y Confort',
    description: 'Ambiente climatizado con mesa, sillas nórdicas, iluminación cálida y mueble con Smart TV.',
    category: 'living',
    department: 'dpto1',
    imageUrl: '/photos/living_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'cocina-equipada',
    title: 'Cocina Totalmente Equipada',
    description: 'Mesada completa con microondas, pava eléctrica, tostadora, frigobar y vajilla lista para usar.',
    category: 'cocina',
    department: 'dpto1',
    imageUrl: '/photos/kitchen_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'espacio-trabajo',
    title: 'Conectividad & Workspace',
    description: 'Zona de trabajo funcional y centro multimedia con Wi-Fi veloz para home office.',
    category: 'living',
    department: 'dpto1',
    imageUrl: '/photos/workspace_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'bano-completo',
    title: 'Baño Completo con Amenities',
    description: 'Baño equipado con ducha de agua caliente continua a gas natural, jabón de cuerpo y shampoo.',
    category: 'bano',
    department: 'dpto1',
    imageUrl: '/photos/bathroom_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'patio-interno',
    title: 'Patio Interno Luminoso',
    description: 'Sector descubierto privado que aporta aire fresco y luz natural a los ambientes.',
    category: 'bano',
    department: 'dpto1',
    imageUrl: '/photos/patio_clean.jpg',
    badge: 'DPTO 1',
  },
  {
    id: 'cochera-porton',
    title: 'Cochera Cubierta con Portón',
    description: 'Estacionamiento techado dentro del inmueble con portón corredizo para máxima seguridad.',
    category: 'exterior',
    department: 'dpto1',
    imageUrl: '/photos/garage_clean.jpg',
    badge: 'DPTO 1',
  },

  // DPTO 2 (Nuevas fotos reales)
  {
    id: 'dpto2-cochera',
    title: 'Ingreso y Cochera Cubierta Privada',
    description: 'Cochera amplia y techada con acceso directo al departamento y portón de seguridad.',
    category: 'exterior',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/Ingreso_y_cochera_7f638618.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-ingreso',
    title: 'Acceso Principal y Seguridad Externa',
    description: 'Puerta de ingreso moderna bajo galería techada con iluminación exterior y cámara perimetral.',
    category: 'exterior',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/ingreso_3098ead4.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-dormitorio-completo',
    title: 'Dormitorio Amplio (Cama Matrimonial + Individual)',
    description: 'Habitación espaciosa con sommier matrimonial, cama individual adicional, mesas de luz y placard.',
    category: 'dormitorio',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/habitacionfoto2_a9156595.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-dormitorio-split',
    title: 'Dormitorio Principal con Split Frío/Calor',
    description: 'Sommier matrimonial con ropa de cama incluida, velador individual y aire acondicionado split.',
    category: 'dormitorio',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/habitacion_0448b108.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-sillon-cama-abierto',
    title: 'Sillón Cama Desplegable (4ª Plaza)',
    description: 'Práctico sillón cama abierto en el estar para alojar cómodamente hasta 4 huéspedes, junto a calefacción a gas.',
    category: 'dormitorio',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/sillon_cama_2_a40a4e79.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-cocina-comedor',
    title: 'Cocina-Comedor Integrado & Smart TV',
    description: 'Ambiente amplio y luminoso con mesa para 4 personas, Smart TV amurado y vista integral a la cocina.',
    category: 'living',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/cocina_comedor_a32628af.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-comedor',
    title: 'Estar Comedor con Luz Natural',
    description: 'Juego de comedor para 4 huéspedes, ventilador de techo con luz LED, cortinas y sillón de descanso.',
    category: 'living',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/comedor_b8f8092b.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-sillon-cama',
    title: 'Sillón de Descanso en el Estar',
    description: 'Sillón confortable en el área de living que se convierte en cama adicional cuando se necesita.',
    category: 'living',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/sillon_cama_bc04f905.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-cocina',
    title: 'Cocina Completa con Horno y Termotanque',
    description: 'Mesada de granito equipada con cocina a gas con horno, campana extractora, microondas, pava eléctrica y vajilla.',
    category: 'cocina',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/cocina_b4957869.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-bano',
    title: 'Baño Moderno Completo con Mampara',
    description: 'Vanitory con espejo, sanitarios completos, amenities de bienvenida y mampara divisoria de ducha.',
    category: 'bano',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/ba_o_6b40ac71.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-ducha',
    title: 'Sector de Ducha con Agua Caliente Continua',
    description: 'Ducha amplia revestida en porcelanato estilo mármol abastecida por termotanque a gas natural.',
    category: 'bano',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/ducha_ba_o_b1474ad1.jpeg',
    badge: 'DPTO 2',
  },
  {
    id: 'dpto2-patio',
    title: 'Patio Interno Privado y Descubierto',
    description: 'Patio propio con ventilación natural, rejas superiores de seguridad y soga para tender ropa.',
    category: 'bano',
    department: 'dpto2',
    imageUrl: '/assets/aistudio/patio_interno_adef6fad.jpeg',
    badge: 'DPTO 2',
  },

  // Entorno Compartido
  {
    id: 'dique-cruzdeleje',
    title: 'Dique Arturo U. Illia a 9 min.',
    description: 'Majestuoso embalse y lago de Cruz del Eje, con boulevard y ciclovía ideal para paseos y relax.',
    category: 'entorno',
    department: 'shared',
    imageUrl: '/photos/dique_clean.jpg',
    badge: 'Entorno · Cruz del Eje',
  },
];

export const NEARBY_POINTS = [
  {
    name: 'Plaza 25 de Mayo & Catedral',
    time: '3 min',
    desc: 'Centro cívico, bares, cafés, heladerías, cine y la emblemática Catedral Virgen del Carmen.',
    distance: '1.2 km',
    category: 'Centro & Gastronomía',
  },
  {
    name: 'Ruta Nacional 38',
    time: '7 min',
    desc: 'Conexión directa y rápida hacia el resto del Valle de Punilla y el norte cordobés.',
    distance: '3.5 km',
    category: 'Rutas & Accesibilidad',
  },
  {
    name: 'Dique Arturo U. Illia',
    time: '9 min',
    desc: 'Boulevard con ciclovía ideal para caminatas, deportes náuticos y atardeceres frente al agua.',
    distance: '4.8 km',
    category: 'Naturaleza & Deporte',
  },
  {
    name: 'Barrio Residencial Benito Bracamonte',
    time: 'En el lugar',
    desc: 'Zona residencial muy tranquila, segura y vistosa para un descanso sin ruidos.',
    distance: '0 km',
    category: 'Ubicación Inmediata',
  },
];

export const BROCHURE_PAGES = [
  { page: 1, title: 'Portada & Presentación', image: '/brochure/page_1.png' },
  { page: 2, title: 'El Departamento & Espacios', image: '/brochure/page_2.png' },
  { page: 3, title: 'Cocina & Confort Asegurado', image: '/brochure/page_3.png' },
  { page: 4, title: 'Conectividad & Ubicación Privilegiada', image: '/brochure/page_4.png' },
  { page: 5, title: 'Tarifas & Condiciones', image: '/brochure/page_5.png' },
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-101',
    code: 'PM-7842',
    guestName: 'Mariana Gomez',
    guestEmail: 'mariana.gomez@gmail.com',
    guestPhone: '351 458-9921',
    guestDni: '34.821.455',
    guestOrigin: 'Córdoba Capital',
    checkIn: '2026-10-25',
    checkOut: '2026-10-28',
    nights: 3,
    guestsCount: 2,
    estimatedArrival: '16:00 hs',
    specialRequests: 'Llegamos en auto particular, usaremos la cochera.',
    pricePerNight: 45000,
    subtotal: 135000,
    discountAmount: 16200,
    discountPercentage: 12,
    totalPrice: 118800,
    depositAmount: 59400,
    balanceDue: 59400,
    status: 'confirmada',
    createdAt: '2026-10-18T14:30:00Z',
  },
  {
    id: 'res-102',
    code: 'PM-8193',
    guestName: 'Carlos Benítez',
    guestEmail: 'carlos.b@outlook.com',
    guestPhone: '3549 40-1122',
    guestDni: '28.910.334',
    guestOrigin: 'Villa Carlos Paz',
    checkIn: '2026-11-02',
    checkOut: '2026-11-04',
    nights: 2,
    guestsCount: 3,
    estimatedArrival: '18:30 hs',
    specialRequests: 'Por favor dejar toallas extra para el 3er huésped.',
    pricePerNight: 45000,
    subtotal: 90000,
    discountAmount: 0,
    discountPercentage: 0,
    totalPrice: 90000,
    depositAmount: 45000,
    balanceDue: 45000,
    status: 'confirmada',
    createdAt: '2026-10-19T09:15:00Z',
  },
];
