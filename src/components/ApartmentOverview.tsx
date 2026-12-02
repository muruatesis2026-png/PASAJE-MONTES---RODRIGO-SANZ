import React, { useState, useEffect, useMemo } from 'react';
import {
  BedDouble,
  LayoutGrid,
  Car,
  Laptop,
  Flame,
  UtensilsCrossed,
  Sparkles,
  Maximize2,
  Calendar,
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  Building2,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { DEPARTMENT_SHOWCASE, GALLERY_PHOTOS } from '../data/lodgingData';
import { DepartmentId, GalleryPhoto } from '../types';

export type GalleryDepartmentFilter = 'all' | DepartmentId;

interface ApartmentOverviewProps {
  onOpenBooking: () => void;
  selectedDepartment?: DepartmentId;
  onSelectDepartment?: (dept: DepartmentId) => void;
  activeGalleryDept?: GalleryDepartmentFilter;
  onChangeGalleryDept?: (dept: GalleryDepartmentFilter) => void;
  selectedPhotoId?: string | null;
  onCloseSelectedPhoto?: () => void;
}

export const ApartmentOverview: React.FC<ApartmentOverviewProps> = ({
  onOpenBooking,
  selectedDepartment = 'dpto1',
  onSelectDepartment,
  activeGalleryDept,
  onChangeGalleryDept,
  selectedPhotoId,
  onCloseSelectedPhoto,
}) => {
  const [internalDeptFilter, setInternalDeptFilter] = useState<GalleryDepartmentFilter>('all');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const deptFilter = activeGalleryDept ?? internalDeptFilter;
  const setDeptFilter = (dept: GalleryDepartmentFilter) => {
    setInternalDeptFilter(dept);
    if (onChangeGalleryDept) {
      onChangeGalleryDept(dept);
    }
  };

  const categories = [
    { id: 'all', label: 'Todas las fotos' },
    { id: 'dormitorio', label: 'Dormitorio' },
    { id: 'living', label: 'Living & Estar' },
    { id: 'cocina', label: 'Cocina Equipada' },
    { id: 'bano', label: 'Baño & Patio' },
    { id: 'exterior', label: 'Fachada & Cochera' },
    { id: 'entorno', label: 'Dique & Entorno' },
  ];

  const dpto1Count = useMemo(
    () => GALLERY_PHOTOS.filter((p) => p.department === 'dpto1').length,
    []
  );
  const dpto2Count = useMemo(
    () => GALLERY_PHOTOS.filter((p) => p.department === 'dpto2').length,
    []
  );

  const filteredPhotos = useMemo(() => {
    return GALLERY_PHOTOS.filter((photo) => {
      const matchesCategory = activeFilter === 'all' || photo.category === activeFilter;
      if (!matchesCategory) return false;

      if (deptFilter === 'all') return true;
      if (activeFilter === 'entorno' && photo.department === 'shared') return true;
      return photo.department === deptFilter;
    });
  }, [activeFilter, deptFilter]);

  // If selectedPhotoId prop changes, ensure it's visible and open in lightbox
  useEffect(() => {
    if (selectedPhotoId) {
      const target = GALLERY_PHOTOS.find((p) => p.id === selectedPhotoId);
      if (target) {
        if (target.department === 'dpto1' || target.department === 'dpto2') {
          setDeptFilter(target.department);
        } else {
          setDeptFilter('all');
        }
        setActiveFilter('all');
      }
    }
  }, [selectedPhotoId]);

  useEffect(() => {
    if (selectedPhotoId) {
      const idx = filteredPhotos.findIndex((p) => p.id === selectedPhotoId);
      if (idx !== -1) {
        setLightboxIndex(idx);
      }
    }
  }, [selectedPhotoId, filteredPhotos]);

  // Keep lightboxIndex safe if filters change
  useEffect(() => {
    if (lightboxIndex !== null && lightboxIndex >= filteredPhotos.length) {
      setLightboxIndex(filteredPhotos.length > 0 ? 0 : null);
    }
  }, [filteredPhotos.length, lightboxIndex]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null || filteredPhotos.length === 0) return;
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev! + 1) % filteredPhotos.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev! - 1 + filteredPhotos.length) % filteredPhotos.length);
      } else if (e.key === 'Escape') {
        closeLightbox();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  const closeLightbox = () => {
    setLightboxIndex(null);
    if (onCloseSelectedPhoto) {
      onCloseSelectedPhoto();
    }
  };

  const currentPhoto: GalleryPhoto | null =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  const handleJumpToDepartmentGallery = (deptId: DepartmentId) => {
    setDeptFilter(deptId);
    setActiveFilter('all');
    const galleryEl = document.getElementById('galeria');
    if (galleryEl) {
      galleryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleReserveDepartment = (deptId: DepartmentId) => {
    if (onSelectDepartment) {
      onSelectDepartment(deptId);
    }
    onOpenBooking();
  };

  const keyFeatures = [
    {
      icon: BedDouble,
      title: 'Dormitorios Amplios & Ropa Blanca',
      desc: 'Contamos con 2 departamentos cómodos y luminosos para descansar. Ropa de cama y toallas incluidas.',
      tag: 'Hasta 4 personas',
    },
    {
      icon: LayoutGrid,
      title: 'Ambientes Amplios & Patio Interno',
      desc: 'Estar-comedor integrado, baño completo con jabón de cuerpo y shampoo, y patio interno privado descubierto.',
      tag: 'Luz natural',
    },
    {
      icon: Car,
      title: 'Cochera Cubierta con Portón',
      desc: 'Tu vehículo seguro y bajo techo dentro del predio. Portón corredizo con traba y vigilancia externa perimetral.',
      tag: 'Acceso directo',
    },
    {
      icon: Laptop,
      title: 'Fibra Óptica & Smart TV',
      desc: 'Wi-Fi de excelente velocidad para home office o streaming y Smart TV con aplicaciones instaladas.',
      tag: 'Conectividad',
    },
    {
      icon: Flame,
      title: 'Gas Natural & Split Frío/Calor',
      desc: 'Termotanque a gas de alta recuperación para agua caliente continua y climatización para cualquier época del año.',
      tag: 'Todo el año',
    },
    {
      icon: UtensilsCrossed,
      title: 'Cocina Equipada & Infusiones',
      desc: 'Vajilla completa, heladera, microondas, pava eléctrica y surtido de té y café de bienvenida.',
      tag: 'Equipamiento',
    },
  ];

  return (
    <section id="departamento" className="py-16 bg-[#FBF8F3] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4D7080]/10 text-[#4D7080] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>2 Departamentos de Residencia Temporaria</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Los Departamentos & Galería de Fotos
          </h2>
          <p className="text-base sm:text-lg text-[#375663] font-medium">
            Cómodos, luminosos y funcionales para hasta 4 personas en Cruz del Eje.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Elegí entre nuestras dos unidades en planta baja sin escaleras, ambas con cochera techada privada, climatización continua y patio interno propio.
          </p>
        </div>

        {/* 2-Department Showcase Cards (DPTO 1 & DPTO 2) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {DEPARTMENT_SHOWCASE.map((unit) => {
            const unitPhotosCount = unit.id === 'dpto1' ? dpto1Count : dpto2Count;
            const isSelectedForBooking = selectedDepartment === unit.id;
            const isActiveInGallery = deptFilter === unit.id;

            return (
              <div
                key={unit.id}
                className={`bg-white rounded-3xl overflow-hidden border transition-all flex flex-col justify-between ${
                  isSelectedForBooking || isActiveInGallery
                    ? 'border-[#4D7080] shadow-md'
                    : 'border-slate-200/90 shadow-xs hover:shadow-md'
                }`}
              >
                <div>
                  {/* Cover Photo */}
                  <div
                    onClick={() => handleJumpToDepartmentGallery(unit.id)}
                    className="relative h-56 sm:h-64 overflow-hidden cursor-pointer group"
                  >
                    <img
                      src={unit.coverPhoto}
                      alt={`${unit.name} - ${unit.subtitle}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="bg-[#375663]/95 backdrop-blur-sm text-white text-xs font-extrabold px-3 py-1 rounded-lg border border-white/15">
                        {unit.name}
                      </span>
                      <span className="bg-black/55 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-lg border border-white/15 flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-300" />
                        <span>{unitPhotosCount} fotos reales</span>
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 mb-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{unit.subtitle}</span>
                      </div>
                      <h3 className="text-xl font-extrabold tracking-tight">
                        {unit.name} · Pasaje Montes
                      </h3>
                    </div>
                  </div>

                  {/* Mini 3-photo preview strip */}
                  <div className="grid grid-cols-3 gap-2 p-3 bg-[#F8F6F0] border-b border-slate-100">
                    {unit.previewPhotos.map((thumb, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleJumpToDepartmentGallery(unit.id)}
                        className="relative rounded-xl overflow-hidden h-20 border border-slate-200 group cursor-pointer text-left"
                      >
                        <img
                          src={thumb.src}
                          alt={`${unit.name} - ${thumb.label}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <span className="absolute bottom-1 left-1.5 right-1.5 text-[10px] font-semibold text-white truncate">
                          {thumb.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Description & Highlights */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {unit.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {unit.highlights.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-xs text-slate-700 font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleJumpToDepartmentGallery(unit.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      isActiveInGallery
                        ? 'bg-[#4D7080]/10 text-[#375663] border-[#4D7080]'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Ver fotos de {unit.name}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReserveDepartment(unit.id)}
                    className="px-4 py-2 bg-[#4D7080] hover:bg-[#375663] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Cotizar {unit.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compact Key Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {keyFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex items-start gap-4 group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#4D7080]/10 text-[#4D7080] group-hover:bg-[#4D7080] group-hover:text-white transition-colors flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-[#4D7080] transition-colors truncate">
                      {feat.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {feat.desc}
                  </p>
                  <span className="inline-block mt-2 text-[11px] font-medium text-[#4D7080]">
                    {feat.tag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Inner Anchor for #galeria links */}
        <div id="galeria" className="pt-2 scroll-mt-24 space-y-5">
          {/* Gallery Header & Unit Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#4D7080]" />
                <h3 className="text-xl font-bold text-slate-900">
                  Fotografías Reales de Cada Espacio
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Filtrá por unidad o ambiente y hacé clic sobre cualquier imagen para ampliarla.
              </p>
            </div>

            {/* Department Segmented Selector */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200/90 rounded-2xl shadow-2xs self-start lg:self-auto">
              <button
                type="button"
                onClick={() => setDeptFilter('all')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  deptFilter === 'all'
                    ? 'bg-[#375663] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Todos ({GALLERY_PHOTOS.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDeptFilter('dpto1');
                  if (activeFilter === 'entorno') setActiveFilter('all');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  deptFilter === 'dpto1'
                    ? 'bg-[#4D7080] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                DPTO 1 · Máx. 3 pers. ({dpto1Count})
              </button>

              <button
                type="button"
                onClick={() => {
                  setDeptFilter('dpto2');
                  if (activeFilter === 'entorno') setActiveFilter('all');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  deptFilter === 'dpto2'
                    ? 'bg-[#4D7080] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                DPTO 2 · Máx. 4 pers. ({dpto2Count})
              </button>
            </div>
          </div>

          {/* Room / Category Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => {
              const isActive = activeFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#4D7080] text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Unified Photo Gallery Grid */}
          {filteredPhotos.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                No hay fotos en esta combinación de filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeptFilter('all');
                  setActiveFilter('all');
                }}
                className="px-4 py-2 bg-[#4D7080] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Ver todas las fotografías
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPhotos.map((photo, index) => {
                const unitText =
                  photo.department === 'dpto1'
                    ? 'DPTO 1 · Hasta 3 pers.'
                    : photo.department === 'dpto2'
                    ? 'DPTO 2 · Hasta 4 pers.'
                    : 'Entorno · Cruz del Eje';

                return (
                  <div
                    key={photo.id}
                    onClick={() => setLightboxIndex(index)}
                    className="group bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border border-slate-200/80 cursor-pointer flex flex-col"
                  >
                    <div className="relative h-56 sm:h-60 overflow-hidden bg-slate-100">
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                      <div className="absolute top-3 right-3 p-2 bg-black/45 backdrop-blur-sm rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-4 h-4" />
                      </div>

                      <div className="absolute bottom-3 left-3.5 right-3.5 text-white space-y-0.5">
                        <span className="block text-[11px] font-semibold text-emerald-300">
                          {unitText}
                        </span>
                        <h4 className="font-bold text-sm sm:text-base leading-snug drop-shadow-sm group-hover:text-white transition-colors">
                          {photo.title}
                        </h4>
                      </div>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {photo.description}
                      </p>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#4D7080] font-semibold">
                        <span>Click para ampliar foto</span>
                        <span>→</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Booking CTA Bar */}
          <div className="mt-8 bg-gradient-to-r from-[#4D7080] to-[#375663] rounded-2xl p-5 text-white shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-base font-bold">
                ¿Listo para disfrutar de Pasaje Montes?
              </h4>
              <p className="text-xs text-slate-200">
                Elegí DPTO 1 o DPTO 2 y asegurá tu estadía con el 50% de seña por transferencia.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" />
              <span>Ver Fechas Disponibles</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && currentPhoto && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in duration-200">
          {/* Top Bar */}
          <div className="w-full max-w-6xl flex items-center justify-between text-white py-2">
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <span className="font-bold text-emerald-300">
                Foto {lightboxIndex + 1} de {filteredPhotos.length}
              </span>
              <span className="text-white/40" aria-hidden="true">·</span>
              <span className="font-semibold text-slate-200 hidden sm:inline">
                {currentPhoto.department === 'dpto1'
                  ? 'DPTO 1'
                  : currentPhoto.department === 'dpto2'
                  ? 'DPTO 2'
                  : 'Entorno'}{' '}
                — {currentPhoto.title}
              </span>
            </div>

            <button
              type="button"
              onClick={closeLightbox}
              className="p-2 text-white hover:bg-white/20 rounded-full transition-colors cursor-pointer"
              aria-label="Cerrar vista ampliada"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Central Image Container */}
          <div className="relative flex-1 w-full max-w-5xl flex items-center justify-center my-auto overflow-hidden">
            <img
              src={currentPhoto.imageUrl}
              alt={currentPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl transition-transform duration-300"
            />

            {/* Prev button */}
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (prev) => (prev! - 1 + filteredPhotos.length) % filteredPhotos.length
                  );
                }}
                className="absolute left-2 sm:left-4 p-3 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors border border-white/20 cursor-pointer"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Next button */}
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev! + 1) % filteredPhotos.length);
                }}
                className="absolute right-2 sm:right-4 p-3 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors border border-white/20 cursor-pointer"
                aria-label="Foto siguiente"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption & Action */}
          <div className="w-full max-w-4xl bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 text-white border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
            <div>
              <h3 className="text-base font-bold text-emerald-300">{currentPhoto.title}</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">{currentPhoto.description}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (
                  (currentPhoto.department === 'dpto1' || currentPhoto.department === 'dpto2') &&
                  onSelectDepartment
                ) {
                  onSelectDepartment(currentPhoto.department);
                }
                closeLightbox();
                onOpenBooking();
              }}
              className="shrink-0 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-4 h-4" />
              <span>Reservar Fechas</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
