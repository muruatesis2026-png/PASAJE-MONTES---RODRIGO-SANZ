import { Amenity, BankDetails, DepartmentOption, GalleryPhoto, Reservation } from '../types';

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

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'exterior-fachada',
    title: 'Fachada y Acceso Principal',
    description: 'Entrada moderna, cochera cubierta y portal de acceso en Benito Bracamonte 201.',
    category: 'exterior',
    imageUrl: '/photos/exterior_main_clean.jpg',
    badge: 'Acceso Privado',
  },
  {
    id: 'dormitorio-principal',
    title: 'Dormitorio Amplio y Acogedor',
    description: 'Dormitorio amplio y confortable, equipado con blanquería completa (2 departamentos disponibles para hasta 4 personas).',
    category: 'dormitorio',
    imageUrl: '/photos/bedroom_clean.jpg',
    badge: 'Hasta 4 Personas',
  },
  {
    id: 'living-comedor',
    title: 'Estar Comedor y Confort',
    description: 'Ambiente climatizado con mesa, sillas nórdicas, iluminación cálida y mueble con Smart TV.',
    category: 'living',
    imageUrl: '/photos/living_clean.jpg',
    badge: '2 Ambientes Amplios',
  },
  {
    id: 'cocina-equipada',
    title: 'Cocina Totalmente Equipada',
    description: 'Mesada completa con microondas, pava eléctrica, tostadora, frigobar y vajilla lista para usar.',
    category: 'cocina',
    imageUrl: '/photos/kitchen_clean.jpg',
    badge: 'Equipada al 100%',
  },
  {
    id: 'espacio-trabajo',
    title: 'Conectividad & Workspace',
    description: 'Zona de trabajo funcional y centro multimedia con Wi-Fi veloz para home office.',
    category: 'living',
    imageUrl: '/photos/workspace_clean.jpg',
    badge: 'Wi-Fi Veloz',
  },
  {
    id: 'bano-completo',
    title: 'Baño Completo con Amenities',
    description: 'Baño equipado con ducha de agua caliente continua a gas natural, jabón de cuerpo y shampoo.',
    category: 'bano',
    imageUrl: '/photos/bathroom_clean.jpg',
    badge: 'Termotanque a Gas',
  },
  {
    id: 'patio-interno',
    title: 'Patio Interno Luminoso',
    description: 'Sector descubierto privado que aporta aire fresco y luz natural a los ambientes.',
    category: 'bano',
    imageUrl: '/photos/patio_clean.jpg',
    badge: 'Espacio al Aire Libre',
  },
  {
    id: 'cochera-porton',
    title: 'Cochera Cubierta con Portón',
    description: 'Estacionamiento techado dentro del inmueble con portón corredizo para máxima seguridad.',
    category: 'exterior',
    imageUrl: '/photos/garage_clean.jpg',
    badge: 'Cochera Techada',
  },
  {
    id: 'dique-cruzdeleje',
    title: 'Dique Arturo U. Illia a 9 min.',
    description: 'Majestuoso embalse y lago de Cruz del Eje, con boulevard y ciclovía ideal para paseos y relax.',
    category: 'entorno',
    imageUrl: '/photos/dique_clean.jpg',
    badge: 'A minutos del Lago',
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
