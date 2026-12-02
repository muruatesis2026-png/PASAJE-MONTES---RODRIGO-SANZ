import React, { useState, useRef, useEffect } from 'react';
import { DEPARTMENTS } from '../data/lodgingData';
import { DepartmentId } from '../types';
import { checkRangeAvailability } from '../utils/dateUtils';
import {
  Users,
  Car,
  Wifi,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Flame,
  Ban,
  Building2,
  ChevronDown,
  Minus,
  Plus,
} from 'lucide-react';

interface HeroProps {
  checkInDate: string;
  setCheckInDate: (date: string) => void;
  checkOutDate: string;
  setCheckOutDate: (date: string) => void;
  selectedDepartment: DepartmentId;
  onDepartmentChange: (dept: DepartmentId) => void;
  adultsCount: number;
  minorsCount: number;
  infantsCount: number;
  onUpdateGuests: (next: { adults?: number; minors?: number; infants?: number }) => void;
  onSearchClick: () => void;
  onOpenBrochure: () => void;
  onViewDepartmentPhotos?: (dept: DepartmentId) => void;
  unavailableDates?: Set<string>;
}

export const Hero: React.FC<HeroProps> = ({
  checkInDate,
  setCheckInDate,
  checkOutDate,
  setCheckOutDate,
  selectedDepartment,
  onDepartmentChange,
  adultsCount,
  minorsCount,
  infantsCount,
  onUpdateGuests,
  onSearchClick,
  onViewDepartmentPhotos,
  unavailableDates = new Set(),
}) => {
  const [isGuestsMenuOpen, setIsGuestsMenuOpen] = useState(false);
  const guestsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (guestsMenuRef.current && !guestsMenuRef.current.contains(e.target as Node)) {
        setIsGuestsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentDepartment = DEPARTMENTS.find((d) => d.id === selectedDepartment) || DEPARTMENTS[0];
  const totalGuests = adultsCount + minorsCount + infantsCount;
  const maxGuests = currentDepartment.maxGuests;

  const hasRangeSelected = Boolean(checkInDate && checkOutDate);
  const rangeCheck = checkRangeAvailability(checkInDate, checkOutDate, unavailableDates);
  const isConflict = hasRangeSelected && !rangeCheck.available;

  const showcaseMainImage =
    selectedDepartment === 'dpto2'
      ? '/assets/aistudio/Ingreso_y_cochera_7f638618.jpeg'
      : '/photos/exterior_main_clean.jpg';

  const showcaseThumbs =
    selectedDepartment === 'dpto2'
      ? [
          { src: '/assets/aistudio/habitacionfoto2_a9156595.jpeg', label: 'Dormitorio' },
          { src: '/assets/aistudio/cocina_comedor_a32628af.jpeg', label: 'Cocina & Estar' },
          { src: '/assets/aistudio/ba_o_6b40ac71.jpeg', label: 'Baño' },
        ]
      : [
          { src: '/photos/bedroom_clean.jpg', label: 'Dormitorio' },
          { src: '/photos/living_clean.jpg', label: 'Living & TV' },
          { src: '/photos/dique_clean.jpg', label: 'Dique (9 min)' },
        ];

  const formatGuestsSummary = () => {
    const parts: string[] = [`${adultsCount} ${adultsCount === 1 ? 'Mayor' : 'Mayores'}`];
    if (minorsCount > 0) parts.push(`${minorsCount} Men.`);
    if (infantsCount > 0) parts.push(`${infantsCount} Niñ.`);
    return `${totalGuests} pers. (${parts.join(', ')})`;
  };

  return (
    <div className="relative bg-gradient-to-b from-[#375663] via-[#4D7080] to-[#FBF8F3] pt-6 pb-20">
      {/* Background Decorative Patterns */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white blur-3xl"></div>
        <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-emerald-300 blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Headings & Value Proposition */}
          <div className="lg:col-span-7 text-white space-y-6 pt-2 lg:pt-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-medium">
              <MapPin className="w-4 h-4 text-emerald-300" />
              <span>Benito Bracamonte 201 · Cruz del Eje, Córdoba</span>
            </div>

            <div className="space-y-2">
              <span className="font-handwriting text-3xl sm:text-4xl lg:text-5xl text-[#D8EBF3] block drop-shadow">
                Un descanso camino al lago
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Tu lugar para <span className="text-emerald-300 underline decoration-emerald-400/50 underline-offset-8">desconectar</span>
              </h1>
            </div>

            <p className="text-base sm:text-lg text-slate-100 max-w-2xl leading-relaxed font-normal">
              Con la tranquilidad que necesitás y ambientes amenos para sentirte a gusto, el lugar te invita a un descanso placentero. A minutos del Dique de Cruz del Eje y de la Plaza 25 de Mayo.
            </p>

            {/* Quick feature items */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs font-medium text-slate-100">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                <Users className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Hasta 4 personas</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                <Car className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Cochera cubierta</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                <Wifi className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Wi-Fi veloz + TV</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                <Flame className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Gas Natural & A/C</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Vigilancia externa</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Bonif. 3+ noches</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
            </div>
          </div>

          {/* Right Column: Featured Visual Showcase Card (Synced with DPTO 1 / DPTO 2) */}
          <div className="lg:col-span-5">
            <div className="relative group rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 bg-white">
              {/* Unit Tabs inside Showcase Header */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#F8F6F0] border-b border-slate-200">
                <span className="text-[11px] font-bold text-[#375663] truncate">
                  2 Departamentos Disponibles
                </span>
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200">
                  {DEPARTMENTS.map((dept) => {
                    const active = selectedDepartment === dept.id;
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => onDepartmentChange(dept.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#4D7080] text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {dept.name} ({dept.maxGuests}p)
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Image */}
              <div
                onClick={() => onViewDepartmentPhotos?.(selectedDepartment)}
                className="relative h-64 sm:h-72 overflow-hidden cursor-pointer"
              >
                <img
                  src={showcaseMainImage}
                  alt={`Fachada e ingreso ${currentDepartment.name} - Pasaje Montes`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-black/20"></div>

                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <p className="text-xs sm:text-sm font-semibold tracking-wide text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{currentDepartment.name} · {currentDepartment.maxGuests} personas máximo</span>
                  </p>
                  <p className="text-xs text-slate-200 mt-0.5">
                    Totalmente equipado · Cochera cubierta privada · Ver todas las fotos →
                  </p>
                </div>
              </div>

              {/* Sub-gallery strip */}
              <div className="grid grid-cols-3 p-2.5 gap-2 bg-[#F8F6F0]">
                {showcaseThumbs.map((thumb, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onViewDepartmentPhotos?.(selectedDepartment)}
                    className="relative rounded-lg overflow-hidden h-20 shadow-sm border border-slate-200 cursor-pointer text-left"
                  >
                    <img
                      src={thumb.src}
                      alt={`${currentDepartment.name} - ${thumb.label}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                    <span className="absolute bottom-1 left-1 bg-black/65 text-[9px] text-white px-1.5 py-0.5 rounded font-medium">
                      {thumb.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Quick Search Floating Box */}
        <div className="mt-10 bg-white rounded-2xl shadow-xl border border-slate-200/80 p-4 sm:p-6 backdrop-blur-md relative z-30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4D7080] block mb-0.5">
                Cotizador Rápido en Línea
              </span>
              <h2 className="text-lg font-bold text-slate-800">
                Seleccioná fechas, departamento y huéspedes
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#375663] bg-[#4D7080]/10 px-3 py-1 rounded-full self-start sm:self-auto">
              <Building2 className="w-3.5 h-3.5 text-[#4D7080]" />
              <span>2 departamentos disponibles (hasta 4 personas)</span>
            </span>
          </div>

          <div className="flex flex-col xl:flex-row xl:items-end gap-3">
            <div className="w-full xl:flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Ingreso */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Ingreso (Check-in 14:00hs)
                </label>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7080] focus:border-transparent text-slate-800 font-medium"
                />
              </div>

              {/* Salida */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Salida (Check-out 10:00hs)
                </label>
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  min={checkInDate || new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7080] focus:border-transparent text-slate-800 font-medium"
                />
              </div>

              {/* Tipo de departamento */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Tipo de departamento
                </label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => onDepartmentChange(e.target.value as DepartmentId)}
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7080] focus:border-transparent text-slate-800 font-semibold cursor-pointer"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Huéspedes (Popover con contadores + / -) */}
              <div className="relative" ref={guestsMenuRef}>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Huéspedes (Máx. {maxGuests} pers.)
                </label>
                <button
                  type="button"
                  onClick={() => setIsGuestsMenuOpen((prev) => !prev)}
                  className={`w-full px-3 py-2.5 text-sm bg-slate-50 border rounded-xl text-left font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isGuestsMenuOpen
                      ? 'border-[#4D7080] ring-2 ring-[#4D7080] bg-white'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2 text-slate-800 truncate">
                    <Users className="w-4 h-4 text-[#4D7080] shrink-0" />
                    <span className="truncate font-semibold">{formatGuestsSummary()}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isGuestsMenuOpen ? 'rotate-180 text-[#4D7080]' : ''
                    }`}
                  />
                </button>

                {isGuestsMenuOpen && (
                  <div className="absolute left-0 right-0 sm:right-auto sm:w-80 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#4D7080]">
                        Cantidad de Huéspedes
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {totalGuests} / {maxGuests} máx.
                      </span>
                    </div>

                    {/* MAYORES */}
                    <div className="flex items-center justify-between gap-3 py-1">
                      <div>
                        <span className="block text-xs font-extrabold text-slate-800">
                          MAYORES
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          18 años o más
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateGuests({ adults: adultsCount - 1 })}
                          disabled={adultsCount <= 1}
                          className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Disminuir mayores"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-black text-slate-900">
                          {adultsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateGuests({ adults: adultsCount + 1 })}
                          disabled={totalGuests >= maxGuests}
                          className="w-8 h-8 rounded-lg border border-[#4D7080] bg-[#4D7080]/10 flex items-center justify-center text-[#375663] hover:bg-[#4D7080] hover:text-white disabled:opacity-35 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Aumentar mayores"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* MENORES 3 A 17 AÑOS */}
                    <div className="flex items-center justify-between gap-3 py-1 border-t border-slate-100 pt-2.5">
                      <div>
                        <span className="block text-xs font-extrabold text-slate-800">
                          MENORES 3 A 17 AÑOS
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          De 3 a 17 años
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateGuests({ minors: minorsCount - 1 })}
                          disabled={minorsCount <= 0}
                          className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Disminuir menores de 3 a 17 años"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-black text-slate-900">
                          {minorsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateGuests({ minors: minorsCount + 1 })}
                          disabled={totalGuests >= maxGuests}
                          className="w-8 h-8 rounded-lg border border-[#4D7080] bg-[#4D7080]/10 flex items-center justify-center text-[#375663] hover:bg-[#4D7080] hover:text-white disabled:opacity-35 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Aumentar menores de 3 a 17 años"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* NIÑOS 0 A 2 AÑOS */}
                    <div className="flex items-center justify-between gap-3 py-1 border-t border-slate-100 pt-2.5">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="block text-xs font-extrabold text-slate-800">
                            NIÑOS 0 A 2 AÑOS
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                            No pagan ($0)
                          </span>
                        </div>
                        <span className="block text-[11px] text-slate-500">
                          Bebés hasta 2 años · Sin cargo
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateGuests({ infants: infantsCount - 1 })}
                          disabled={infantsCount <= 0}
                          className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Disminuir niños de 0 a 2 años"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-black text-slate-900">
                          {infantsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateGuests({ infants: infantsCount + 1 })}
                          disabled={totalGuests >= maxGuests}
                          className="w-8 h-8 rounded-lg border border-[#4D7080] bg-[#4D7080]/10 flex items-center justify-center text-[#375663] hover:bg-[#4D7080] hover:text-white disabled:opacity-35 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Aumentar niños de 0 a 2 años"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 font-medium leading-tight">
                        Máx. {maxGuests} pers. · Niños 0-2 años no pagan ($0)
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsGuestsMenuOpen(false)}
                        className="px-3 py-1.5 bg-[#4D7080] hover:bg-[#375663] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                      >
                        Listo
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action CTA */}
            <div className="w-full xl:w-auto shrink-0 flex flex-col items-center">
              <button
                onClick={onSearchClick}
                className={`w-full xl:w-auto px-6 py-2.5 h-[42px] font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer ${
                  isConflict
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-[#4D7080] hover:bg-[#375663] text-white'
                }`}
              >
                <span>
                  {isConflict
                    ? 'Ver Calendario Libre'
                    : hasRangeSelected
                    ? 'Cotizar y Reservar'
                    : 'Elegir Fechas'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {isConflict && (
                <span className="text-[11px] text-red-600 font-bold mt-1 flex items-center gap-1">
                  <Ban className="w-3 h-3" /> Fecha ocupada o bloqueada
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
