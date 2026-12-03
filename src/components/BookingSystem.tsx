import React, { useState } from 'react';
import { LODGING_INFO, BANK_DETAILS, DEPARTMENTS, DEPARTMENT_SHOWCASE } from '../data/lodgingData';
import { DepartmentId, Reservation, DiscountCoupon } from '../types';
import { api, HostSettings, getPricePerNightForGuests } from '../services/api';
import { AvailabilityCalendar } from './AvailabilityCalendar';
import {
  getAllUnavailableDates,
  checkRangeAvailability,
  formatFriendlyDate,
  getDaysDifference,
} from '../utils/dateUtils';
import {
  Calendar as CalendarIcon,
  Users,
  Clock,
  Sparkles,
  CreditCard,
  Copy,
  Check,
  Send,
  Download,
  AlertCircle,
  FileCheck,
  ArrowRight,
  ShieldCheck,
  Ban,
  CheckCircle2,
  BookOpen,
  RotateCcw,
  Ticket,
  Tag,
  X,
  Building2,
  Minus,
  Plus,
} from 'lucide-react';
import { GuestGuideModal } from './GuestGuideModal';

interface BookingSystemProps {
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
  guestsCount: number;
  onReservationCreated: (reservation: Reservation) => void;
  existingReservations: Reservation[];
  hostSettings: HostSettings;
}

export const BookingSystem: React.FC<BookingSystemProps> = ({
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
  guestsCount,
  onReservationCreated,
  existingReservations,
  hostSettings,
}) => {
  const currentDepartment = DEPARTMENTS.find((d) => d.id === selectedDepartment) || DEPARTMENTS[0];
  // Guest form state
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestDni, setGuestDni] = useState('');
  const [guestOrigin, setGuestOrigin] = useState('');
  const [stayReason, setStayReason] = useState('');
  const [estimatedArrival, setEstimatedArrival] = useState('16:00 hs');
  const [specialRequests, setSpecialRequests] = useState('');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<DiscountCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // UI state
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Fechas & Datos de Reserva, 2: Detalle de Cotización, 3: Confirmación
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);
  const [abandonedMessage, setAbandonedMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [stepSuccessNotice, setStepSuccessNotice] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Calculate unavailable dates (excluding currently confirmed reservation so it doesn't conflict with itself)
  const otherReservations = existingReservations.filter(
    (r) => !confirmedReservation || r.id !== confirmedReservation.id
  );

  const unavailableDates = getAllUnavailableDates(
    otherReservations,
    hostSettings?.blockedDates || []
  );

  // Check if current date range is free of blocked dates
  const rangeCheck = checkRangeAvailability(checkInDate, checkOutDate, unavailableDates);
  const isRangeAvailable = rangeCheck.available;

  // Calculate nights safely using timezone-safe UTC difference
  const calculateNights = (): number => {
    if (!checkInDate || !checkOutDate) return 0;
    const diff = getDaysDifference(checkInDate, checkOutDate);
    return diff > 0 ? diff : 0;
  };

  const nights = calculateNights();
  // Los niños de 0 a 2 años no pagan ($0); la tarifa se calcula sobre mayores + menores de 3 a 17 años
  const payingGuestsCount = Math.max(1, adultsCount + minorsCount);
  const pricePerNight = getPricePerNightForGuests(hostSettings, payingGuestsCount);
  const subtotal = nights * pricePerNight;

  // Bonus discount for 3 or more nights (from PDF page 5)
  const discountThreshold = LODGING_INFO.discountThresholdNights;
  const discountRate = hostSettings?.discountPercentage ?? LODGING_INFO.discountPercentage;
  const hasDiscount = nights >= discountThreshold;
  const discountPercentage = hasDiscount ? discountRate : 0;
  const stayDiscountAmount = hasDiscount ? Math.round((subtotal * discountPercentage) / 100) : 0;
  const priceAfterStayDiscount = subtotal - stayDiscountAmount;

  // Coupon discount calculation
  const couponDiscountAmount = appliedCoupon
    ? Math.round((priceAfterStayDiscount * appliedCoupon.discountPercentage) / 100)
    : 0;

  const totalDiscountAmount = stayDiscountAmount + couponDiscountAmount;
  const discountAmount = totalDiscountAmount;
  const totalPrice = Math.max(0, subtotal - totalDiscountAmount);
  const depositAmount = Math.round(totalPrice * (LODGING_INFO.depositPercentage / 100));
  const balanceDue = totalPrice - depositAmount;

  // Coupon handlers
  const handleApplyCoupon = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCouponError(null);
    setCouponSuccess(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Por favor ingresá el código de tu cupón.');
      return;
    }
    const availableCoupons = hostSettings?.coupons || [];
    const matched = availableCoupons.find(
      (c) => c.code.trim().toUpperCase() === code && c.enabled !== false
    );

    if (matched) {
      setAppliedCoupon(matched);
      setCouponSuccess(`¡Cupón "${matched.code}" aplicado! Tenés un ${matched.discountPercentage}% de descuento.`);
      setCouponError(null);
    } else {
      setCouponError(`El cupón "${code}" no es válido o ya no se encuentra activo.`);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError(null);
    setCouponSuccess(null);
  };

  // Step 1 validation (fechas + campos obligatorios del titular)
  const handleGoToStep2 = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAbandonedMessage(null);

    if (!checkInDate) {
      setFormError('Por favor seleccioná la fecha de ingreso (check-in) en el calendario.');
      setStepSuccessNotice(null);
      return;
    }
    if (!checkOutDate) {
      setFormError('Por favor seleccioná la fecha de salida (check-out) en el calendario.');
      setStepSuccessNotice(null);
      return;
    }
    if (nights <= 0) {
      setFormError('La fecha de salida debe ser posterior a la fecha de ingreso.');
      setStepSuccessNotice(null);
      return;
    }
    if (!isRangeAvailable) {
      const conflictMsg = rangeCheck.conflictDate
        ? `El día ${formatFriendlyDate(rangeCheck.conflictDate)} ya se encuentra ocupado o reservado.`
        : 'Las fechas seleccionadas ya no se encuentran disponibles.';
      setFormError(`Elige una fecha que no esté ocupada: ${conflictMsg} Por favor seleccioná días disponibles marcados en verde en el calendario.`);
      setStepSuccessNotice(null);
      return;
    }

    if (
      !guestName.trim() ||
      !guestPhone.trim() ||
      !guestDni.trim() ||
      !guestOrigin.trim() ||
      !stayReason.trim()
    ) {
      setFormError(
        'Por favor completá todos los campos obligatorios (*): Nombre y apellido, Teléfono/WhatsApp, DNI/Pasaporte, Ciudad o localidad de origen y Motivo de estadía.'
      );
      setStepSuccessNotice(null);
      return;
    }

    setFormError(null);
    setStepSuccessNotice(
      `¡Datos de reserva completos! Revisá el Detalle de Cotización para el período del ${formatFriendlyDate(checkInDate)} al ${formatFriendlyDate(checkOutDate)} (${nights} noche${nights > 1 ? 's' : ''}).`
    );
    setStep(2);

    const bookingEl = document.getElementById('reservas');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleClearDates = () => {
    setCheckInDate('');
    setCheckOutDate('');
    setFormError(null);
    setStepSuccessNotice('Fechas deseleccionadas. Podés elegir un nuevo rango en el calendario.');
    setTimeout(() => {
      setStepSuccessNotice((curr) =>
        curr?.includes('Fechas deseleccionadas') ? null : curr
      );
    }, 3000);
  };

  const buildReservationPayload = (status: 'pendiente_sena' | 'abandonada'): Reservation => {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const specialReqsWithCoupon = [
      specialRequests.trim(),
      appliedCoupon ? `[Cupón aplicado: ${appliedCoupon.code} (-${appliedCoupon.discountPercentage}%)]` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const nowIso = new Date().toISOString();

    return {
      id: `res-${Date.now()}`,
      code: `PM-${randomDigits}`,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      guestDni: guestDni.trim(),
      guestOrigin: guestOrigin.trim(),
      stayReason: stayReason.trim(),
      checkIn: checkInDate,
      checkOut: checkOutDate,
      nights,
      guestsCount,
      department: selectedDepartment,
      departmentLabel: currentDepartment.label,
      adultsCount,
      minorsCount,
      infantsCount,
      estimatedArrival,
      specialRequests: specialReqsWithCoupon || '',
      pricePerNight,
      subtotal,
      discountAmount: totalDiscountAmount,
      discountPercentage: hasDiscount ? discountPercentage : 0,
      couponCode: appliedCoupon?.code || '',
      couponDiscount: couponDiscountAmount || 0,
      totalPrice,
      depositAmount,
      balanceDue,
      status,
      createdAt: nowIso,
      ...(status === 'abandonada' ? { abandonedAt: nowIso } : {}),
    };
  };

  const handleConfirmReservation = async () => {
    if (isSubmitting) return;
    if (
      !guestName.trim() ||
      !guestPhone.trim() ||
      !guestDni.trim() ||
      !guestOrigin.trim() ||
      !stayReason.trim()
    ) {
      setFormError('Faltan datos obligatorios (*) del titular. Volvé al Paso 1 para completarlos.');
      setStepSuccessNotice(null);
      return;
    }

    if (!isRangeAvailable) {
      const conflictMsg = rangeCheck.conflictDate
        ? `El día ${formatFriendlyDate(rangeCheck.conflictDate)} ya se encuentra ocupado.`
        : 'Una o más fechas ya fueron reservadas.';
      setFormError(`Elige una fecha que no esté ocupada: ${conflictMsg}`);
      setStepSuccessNotice(null);
      return;
    }

    setIsSubmitting(true);
    try {
      const newReservation = buildReservationPayload('pendiente_sena');
      const savedReservation = await api.createReservation(newReservation);
      await Promise.race([
        api.notifyHostMovement(savedReservation, 'nueva_reserva', {
          alertEmail: hostSettings.alertEmail,
          webhookUrl: hostSettings.emailWebhookUrl,
          enabled: hostSettings.alertEmailsEnabled,
        }),
        new Promise((resolve) => setTimeout(resolve, 3500)),
      ]).catch(() => {});

      setConfirmedReservation(savedReservation);
      onReservationCreated(savedReservation);
      setFormError(null);
      setAbandonedMessage(null);
      setStepSuccessNotice(
        `¡Paso realizado correctamente! Tu reserva con código ${savedReservation.code} ha sido registrada con éxito en la base de datos.`
      );
      setStep(3);

      const bookingEl = document.getElementById('reservas');
      if (bookingEl) {
        bookingEl.scrollIntoView({ behavior: 'smooth' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAbandonReservation = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const abandonedRes = buildReservationPayload('abandonada');
      const savedAbandoned = await api.createReservation(abandonedRes);
      await Promise.race([
        api.notifyHostMovement(savedAbandoned, 'reserva_abandonada', {
          alertEmail: hostSettings.alertEmail,
          webhookUrl: hostSettings.emailWebhookUrl,
          enabled: hostSettings.alertEmailsEnabled,
        }),
        new Promise((resolve) => setTimeout(resolve, 3500)),
      ]).catch(() => {});

      onReservationCreated(savedAbandoned);
      setFormError(null);
      setStepSuccessNotice(null);
      setAbandonedMessage(
        `La solicitud (${savedAbandoned.code}) fue marcada como abandonada. Las fechas consultadas continúan libres y disponibles.`
      );
      setCheckInDate('');
      setCheckOutDate('');
      setGuestName('');
      setGuestEmail('');
      setGuestPhone('');
      setGuestDni('');
      setGuestOrigin('');
      setStayReason('');
      setSpecialRequests('');
      setAppliedCoupon(null);
      setCouponInput('');
      setCouponError(null);
      setCouponSuccess(null);
      setStep(1);

      const bookingEl = document.getElementById('reservas');
      if (bookingEl) {
        bookingEl.scrollIntoView({ behavior: 'smooth' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const generateWhatsAppMessage = (res: Reservation) => {
    const guestBreakdown =
      res.adultsCount !== undefined
        ? ` (${res.adultsCount} Mayores${res.minorsCount ? `, ${res.minorsCount} Menores 3-17` : ''}${res.infantsCount ? `, ${res.infantsCount} Niños 0-2 [No pagan · $0]` : ''})`
        : '';
    const text = `¡Hola Rodrigo! Acabo de registrar una solicitud de reserva en la web de Pasaje Montes:

📌 *Código:* ${res.code}
${res.departmentLabel ? `🏢 *Departamento:* ${res.departmentLabel}\n` : ''}👤 *Huésped:* ${res.guestName}
📅 *Ingreso:* ${res.checkIn} (14:00 a 20:00hs)
📅 *Salida:* ${res.checkOut} (10:00hs)
🌙 *Estadía:* ${res.nights} noche(s) para ${res.guestsCount} persona(s)${guestBreakdown}
💰 *Total:* ${formatCurrency(res.totalPrice)}${res.couponCode ? ` (Cupón ${res.couponCode}: -${formatCurrency(res.couponDiscount || 0)})` : ''}
💳 *Seña 50%:* ${formatCurrency(res.depositAmount)}
🕒 *Llegada estimada:* ${res.estimatedArrival}
${res.specialRequests ? `📝 *Observaciones:* ${res.specialRequests}` : ''}

Te escribo para enviar el comprobante de transferencia y confirmar la reserva.`;

    return `https://wa.me/${LODGING_INFO.phoneRaw}?text=${encodeURIComponent(text)}`;
  };

  const resetForm = () => {
    setCheckInDate('');
    setCheckOutDate('');
    setStep(1);
    setConfirmedReservation(null);
    setAbandonedMessage(null);
    setGuestName('');
    setGuestEmail('');
    setGuestPhone('');
    setGuestDni('');
    setGuestOrigin('');
    setStayReason('');
    setSpecialRequests('');
    setFormError(null);
    setStepSuccessNotice(null);
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError(null);
    setCouponSuccess(null);
  };

  return (
    <section id="reservas" className="py-20 bg-white scroll-mt-20 border-t border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4D7080]/10 text-[#4D7080] text-xs font-bold uppercase tracking-wider">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Sistema de Reservas en Línea</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Reservá tu estadía
          </h2>
          <p className="text-base text-slate-600">
            Consultá el calendario de disponibilidad en tiempo real. Congelá tu fecha con solo el 50% de seña por transferencia.
          </p>
        </div>

        {/* Multi-step progress bar */}
        <div className="flex items-center justify-center max-w-lg mx-auto mb-10">
          <div className="flex items-center w-full">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
                step >= 1 ? 'bg-[#4D7080] text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              1
            </div>
            <div
              className={`flex-1 h-1 mx-2 ${
                step >= 2 ? 'bg-[#4D7080]' : 'bg-slate-200'
              }`}
            ></div>
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
                step >= 2 ? 'bg-[#4D7080] text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              2
            </div>
            <div
              className={`flex-1 h-1 mx-2 ${
                step >= 3 ? 'bg-[#4D7080]' : 'bg-slate-200'
              }`}
            ></div>
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
                step >= 3 ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              3
            </div>
          </div>
        </div>

        {/* Abandoned Booking Notice */}
        {abandonedMessage && step === 1 && (
          <div className="mb-6 p-4 rounded-xl bg-slate-100 border border-slate-300 text-slate-800 text-sm flex items-start justify-between gap-3 animate-in fade-in">
            <div className="flex items-start gap-3">
              <Ban className="w-5 h-5 shrink-0 text-slate-500 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Reserva abandonada</p>
                <p className="text-xs text-slate-600 mt-0.5">{abandonedMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAbandonedMessage(null)}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Cerrar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step Success Alert (shows when dates are available or step completes) */}
        {stepSuccessNotice && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm flex items-start gap-3 shadow-xs animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-900">¡Paso realizado correctamente!</p>
              <p className="text-xs text-emerald-800 mt-0.5">{stepSuccessNotice}</p>
            </div>
          </div>
        )}

        {/* Error / Conflict Alert */}
        {formError && step !== 3 && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-300 text-red-800 text-sm flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
            <div>
              <p className="font-bold text-red-900">Atención con la reserva</p>
              <p className="text-xs text-red-700 mt-0.5">{formError}</p>
            </div>
          </div>
        )}

        {/* Unavailability conflict banner (only on Step 1 when choosing dates) */}
        {step === 1 && !confirmedReservation && checkInDate && checkOutDate && !isRangeAvailable && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-sm flex items-start gap-3 shadow-xs">
            <Ban className="w-5 h-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900">⚠️ Fechas no disponibles para hospedaje</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Elige una fecha que no esté ocupada: El día <strong>{rangeCheck.conflictDate ? formatFriendlyDate(rangeCheck.conflictDate) : ''}</strong> ya se encuentra bloqueado o reservado por otro huésped. Por favor elegí días libres en verde en el calendario.
              </p>
            </div>
          </div>
        )}

        {/* STEP 1: Fechas & Cotización */}
        {step === 1 && (
          <div className="bg-[#FBF8F3] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-lg border border-slate-200/80">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Visual Calendar & Date Inputs */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <span>Paso 1: Calendario & Fechas</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    {(checkInDate || checkOutDate) && (
                      <button
                        type="button"
                        onClick={handleClearDates}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-800 border border-rose-300 text-xs font-bold transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
                        title="Deseleccionar fechas y elegir un nuevo rango"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                        <span>Borrar selección</span>
                      </button>
                    )}
                    <span className="hidden sm:inline text-xs text-slate-500 font-medium">
                      Tocá las fechas libres para elegirlas
                    </span>
                  </div>
                </div>

                {/* Interactive Visual Calendar */}
                <AvailabilityCalendar
                  checkInDate={checkInDate}
                  setCheckInDate={(date) => {
                    setCheckInDate(date);
                    setFormError(null);
                  }}
                  checkOutDate={checkOutDate}
                  setCheckOutDate={(date) => {
                    setCheckOutDate(date);
                    setFormError(null);
                  }}
                  unavailableDates={unavailableDates}
                  onClearSelection={handleClearDates}
                  onSelectionError={(msg) => {
                    setFormError(msg);
                    setStepSuccessNotice(null);
                  }}
                  onSelectionSuccess={(msg) => {
                    setStepSuccessNotice(msg);
                    setFormError(null);
                  }}
                />

                {/* Traditional Inputs for accessibility */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {/* Check-in */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Ingreso (Check-in)</span>
                      <span className="text-[11px] text-[#4D7080] font-normal">14:00 a 20:00hs</span>
                    </label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => {
                        setCheckInDate(e.target.value);
                        setFormError(null);
                      }}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                    />
                  </div>

                  {/* Check-out */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                      <span>Salida (Check-out)</span>
                      <span className="text-[11px] text-[#4D7080] font-normal">Hasta 10:00hs</span>
                    </label>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => {
                        setCheckOutDate(e.target.value);
                        setFormError(null);
                      }}
                      min={checkInDate || new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tipo de departamento */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#4D7080]" />
                      <span>Tipo de Departamento</span>
                    </span>
                    <span className="text-[11px] text-slate-500">2 unidades disponibles</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DEPARTMENTS.map((dept) => {
                      const isSelected = selectedDepartment === dept.id;
                      return (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => onDepartmentChange(dept.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? 'bg-[#4D7080] text-white border-[#4D7080] shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <span className="block text-sm font-extrabold">{dept.name}</span>
                            <span
                              className={`block text-[11px] font-medium mt-0.5 ${
                                isSelected ? 'text-emerald-200' : 'text-slate-500'
                              }`}
                            >
                              {dept.maxGuests} personas máximo
                            </span>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            Máx. {dept.maxGuests}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Vista previa visual del departamento elegido */}
                  {(() => {
                    const selectedShowcase =
                      DEPARTMENT_SHOWCASE.find((u) => u.id === selectedDepartment) ||
                      DEPARTMENT_SHOWCASE[0];
                    return (
                      <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 shrink-0">
                          <img
                            src={selectedShowcase.coverPhoto}
                            alt={selectedShowcase.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-11 rounded-lg object-cover border border-slate-200"
                          />
                          {selectedShowcase.previewPhotos.slice(0, 2).map((thumb, idx) => (
                            <img
                              key={idx}
                              src={thumb.src}
                              alt={`${selectedShowcase.name} - ${thumb.label}`}
                              referrerPolicy="no-referrer"
                              className="w-12 h-11 rounded-lg object-cover border border-slate-200 hidden sm:block"
                            />
                          ))}
                        </div>
                        <div className="flex-1 min-w-0 text-[11px] text-slate-600 leading-snug">
                          <span className="font-bold text-slate-800 block">
                            {selectedShowcase.name} · {selectedShowcase.subtitle}
                          </span>
                          <span className="line-clamp-2">{selectedShowcase.summary}</span>
                        </div>
                        <a
                          href="#galeria"
                          className="text-[11px] font-bold text-[#4D7080] hover:text-[#375663] underline shrink-0 whitespace-nowrap"
                        >
                          Ver fotos →
                        </a>
                      </div>
                    );
                  })()}
                </div>

                {/* Guests count con modalidad + / - */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#4D7080]" />
                      <span>Huéspedes ({guestsCount} / {currentDepartment.maxGuests})</span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Capacidad máxima {currentDepartment.name}: {currentDepartment.maxGuests} personas
                    </span>
                  </label>
                  <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 px-4">
                    {/* MAYORES */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs font-extrabold text-slate-800">MAYORES</span>
                        <span className="block text-[11px] text-slate-500">18 años o más</span>
                      </div>
                      <div className="flex items-center gap-2.5">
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
                          disabled={guestsCount >= currentDepartment.maxGuests}
                          className="w-8 h-8 rounded-lg border border-[#4D7080] bg-[#4D7080]/10 flex items-center justify-center text-[#375663] hover:bg-[#4D7080] hover:text-white disabled:opacity-35 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Aumentar mayores"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* MENORES 3 A 17 AÑOS */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <span className="block text-xs font-extrabold text-slate-800">
                          MENORES 3 A 17 AÑOS
                        </span>
                        <span className="block text-[11px] text-slate-500">De 3 a 17 años</span>
                      </div>
                      <div className="flex items-center gap-2.5">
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
                          disabled={guestsCount >= currentDepartment.maxGuests}
                          className="w-8 h-8 rounded-lg border border-[#4D7080] bg-[#4D7080]/10 flex items-center justify-center text-[#375663] hover:bg-[#4D7080] hover:text-white disabled:opacity-35 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Aumentar menores de 3 a 17 años"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* NIÑOS 0 A 2 AÑOS */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="block text-xs font-extrabold text-slate-800">
                            NIÑOS 0 A 2 AÑOS
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                            No pagan ($0)
                          </span>
                        </div>
                        <span className="block text-[11px] text-slate-500">
                          Bebés hasta 2 años · Sin cargo en la estadía
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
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
                          disabled={guestsCount >= currentDepartment.maxGuests}
                          className="w-8 h-8 rounded-lg border border-[#4D7080] bg-[#4D7080]/10 flex items-center justify-center text-[#375663] hover:bg-[#4D7080] hover:text-white disabled:opacity-35 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          aria-label="Aumentar niños de 0 a 2 años"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] text-emerald-800 bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-3 py-1.5 font-medium">
                    Los niños de 0 a 2 años no pagan ($0). Cuentan dentro de la capacidad máxima del departamento.
                  </p>
                </div>

                {/* Promo notification badge */}
                <div className="p-3.5 rounded-xl bg-white border border-emerald-200 flex items-start gap-3">
                  <div className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg shrink-0">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-emerald-900">
                      Beneficio por estadía prolongada:
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      Al reservar 3 o más noches se aplica automáticamente una bonificación del {discountRate}% en el precio total.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: DATOS DE RESERVA (sin precios) + Formulario Titular */}
              <form
                onSubmit={handleGoToStep2}
                className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#4D7080]">
                        DATOS DE RESERVA
                      </span>
                      <div className="flex items-center gap-1.5">
                        {isRangeAvailable && nights > 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> Fechas Disponibles
                          </span>
                        ) : checkInDate && checkOutDate && !isRangeAvailable ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                            <Ban className="w-3 h-3" /> Fechas Ocupadas
                          </span>
                        ) : null}
                        {(checkInDate || checkOutDate) && (
                          <button
                            type="button"
                            onClick={handleClearDates}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                            title="Borrar fechas seleccionadas"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Borrar</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900 mt-1.5">
                      {nights > 0
                        ? `${nights} Noche${nights > 1 ? 's' : ''} · ${currentDepartment.name}`
                        : `${currentDepartment.name} · Seleccioná fechas`}
                    </h4>

                    {/* Detalles de la reserva realizada (sin precios) */}
                    <div className="mt-2.5 p-3 rounded-xl bg-[#FBF8F3] border border-slate-200/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="text-slate-500">Departamento:</span>
                        <span className="font-bold text-slate-900">{currentDepartment.label}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="text-slate-500">Ingreso / Salida:</span>
                        <span className="font-bold text-slate-900">
                          {checkInDate && checkOutDate
                            ? `${formatFriendlyDate(checkInDate)} al ${formatFriendlyDate(checkOutDate)}`
                            : 'A seleccionar en calendario'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="text-slate-500">Huéspedes:</span>
                        <span className="font-bold text-slate-900">
                          {guestsCount} {guestsCount === 1 ? 'persona' : 'personas'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 text-right">
                        {adultsCount} {adultsCount === 1 ? 'Mayor' : 'Mayores'}
                        {minorsCount > 0 ? ` · ${minorsCount} ${minorsCount === 1 ? 'Menor' : 'Menores'} (3-17)` : ''}
                        {infantsCount > 0 ? ` · ${infantsCount} ${infantsCount === 1 ? 'Niño' : 'Niños'} (0-2 · Sin cargo $0)` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Formulario de Datos del Titular */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                        Datos del Titular de la Reserva
                      </h5>
                      <span className="text-[10px] font-semibold text-slate-400">
                        * Campos obligatorios
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nombre y apellido <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Ej: Laura Martínez"
                        className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Teléfono / WhatsApp <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          placeholder="Ej: +54 9 351 123-4567"
                          className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Correo electrónico <span className="text-[10px] font-normal text-slate-400">(opcional)</span>
                        </label>
                        <input
                          type="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="Ej: laura@gmail.com"
                          className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          DNI / Pasaporte <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={guestDni}
                          onChange={(e) => setGuestDni(e.target.value)}
                          placeholder="Ej: 32.456.789"
                          className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Ciudad o localidad de origen <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={guestOrigin}
                          onChange={(e) => setGuestOrigin(e.target.value)}
                          placeholder="Ej: Córdoba Capital"
                          className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Horario estimado de llegada
                        </label>
                        <select
                          value={estimatedArrival}
                          onChange={(e) => setEstimatedArrival(e.target.value)}
                          className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                        >
                          <option value="14:00 hs">14:00 hs (Apertura Check-in)</option>
                          <option value="15:00 hs">15:00 hs</option>
                          <option value="16:00 hs">16:00 hs</option>
                          <option value="17:00 hs">17:00 hs</option>
                          <option value="18:00 hs">18:00 hs</option>
                          <option value="19:00 hs">19:00 hs</option>
                          <option value="20:00 hs">20:00 hs (Límite Check-in)</option>
                          <option value="A coordinar">A coordinar con Rodrigo</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Motivo de estadía <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={stayReason}
                          onChange={(e) => setStayReason(e.target.value)}
                          placeholder="Ej: Turismo, descanso, trabajo..."
                          className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Peticiones especiales o notas <span className="text-[10px] font-normal text-slate-400">(opcional)</span>
                      </label>
                      <textarea
                        rows={2}
                        value={specialRequests}
                        onChange={(e) => setSpecialRequests(e.target.value)}
                        placeholder="Ej: Ingresaremos con vehículo en la cochera, horario especial, etc."
                        className="w-full px-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 rounded-xl text-slate-900 text-xs sm:text-sm focus:ring-2 focus:ring-[#4D7080] focus:outline-none"
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      nights > 0 && isRangeAvailable
                        ? 'bg-[#4D7080] hover:bg-[#375663] text-white hover:shadow-md'
                        : nights > 0 && !isRangeAvailable
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-md'
                        : 'bg-[#4D7080]/80 hover:bg-[#4D7080] text-white'
                    }`}
                  >
                    {nights <= 0 ? (
                      <span>Elegir fechas en el calendario para cotizar</span>
                    ) : !isRangeAvailable ? (
                      <>
                        <Ban className="w-4 h-4" />
                        <span>Fechas Ocupadas (Clic para ver aviso)</span>
                      </>
                    ) : (
                      <>
                        <span>Ver Detalle de Cotización</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-slate-500 mt-2 font-medium">
                    {!isRangeAvailable
                      ? '⚠️ Una o más fechas seleccionadas están ocupadas. Elegí fechas libres en verde para avanzar.'
                      : nights <= 0
                      ? 'Hacé clic en el día de llegada y luego en el día de salida en el calendario.'
                      : '✓ Completá los campos obligatorios (*) y avanzá al Paso 2 para ver el valor total.'}
                  </p>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* STEP 2: DETALLE DE COTIZACIÓN + CONFIRMAR / ABANDONAR */}
        {step === 2 && (
          <div className="bg-[#FBF8F3] rounded-3xl p-6 sm:p-10 shadow-lg border border-slate-200/80 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold mb-1 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Paso 1 completado: Datos de reserva cargados</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Paso 2: Detalle de Cotización
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Titular: <strong className="text-slate-900">{guestName}</strong> · {currentDepartment.label} · {formatFriendlyDate(checkInDate)} al {formatFriendlyDate(checkOutDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setFormError(null);
                }}
                className="text-xs font-semibold text-[#4D7080] hover:underline cursor-pointer"
              >
                ← Modificar fechas o datos
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Resumen de Datos Ingresados */}
              <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs space-y-3 text-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block border-b border-slate-100 pb-2">
                  Resumen de Datos de Reserva
                </span>
                <div className="space-y-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Departamento:</span>
                    <span className="font-bold text-slate-900 text-right">{currentDepartment.label}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Estadía:</span>
                    <span className="font-bold text-slate-900 text-right">
                      {nights} noche{nights > 1 ? 's' : ''} ({checkInDate} al {checkOutDate})
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Huéspedes:</span>
                    <span className="font-bold text-slate-900 text-right">
                      {guestsCount} pers. ({adultsCount} May.
                      {minorsCount > 0 ? `, ${minorsCount} Men.` : ''}
                      {infantsCount > 0 ? `, ${infantsCount} Niñ. 0-2 sin cargo` : ''})
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-2 flex justify-between gap-2">
                    <span className="text-slate-500">Titular:</span>
                    <span className="font-bold text-slate-900 text-right">{guestName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Teléfono / WhatsApp:</span>
                    <span className="font-semibold text-slate-800 text-right">{guestPhone}</span>
                  </div>
                  {guestEmail && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">Correo electrónico:</span>
                      <span className="font-semibold text-slate-800 text-right">{guestEmail}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">DNI / Pasaporte:</span>
                    <span className="font-semibold text-slate-800 text-right">{guestDni}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Ciudad de origen:</span>
                    <span className="font-semibold text-slate-800 text-right">{guestOrigin}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Llegada estimada:</span>
                    <span className="font-semibold text-slate-800 text-right">{estimatedArrival}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Motivo de estadía:</span>
                    <span className="font-semibold text-slate-800 text-right">{stayReason}</span>
                  </div>
                  {specialRequests && (
                    <div className="border-t border-slate-100 pt-2">
                      <span className="text-slate-500 block mb-0.5">Peticiones / Notas:</span>
                      <span className="text-slate-700 italic">{specialRequests}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: DETALLE DE COTIZACIÓN completo */}
              <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#4D7080]">
                    DETALLE DE COTIZACIÓN
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    Tarifa: <strong className="text-slate-900">{formatCurrency(pricePerNight)}</strong> / noche
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-slate-600 text-xs sm:text-sm">
                    <span>
                      {currentDepartment.name} ({payingGuestsCount}{' '}
                      {payingGuestsCount === 1 ? 'huésped que abona' : 'huéspedes que abonan'})
                    </span>
                    <span className="font-semibold text-slate-800">{formatCurrency(pricePerNight)} / noche</span>
                  </div>
                  {infantsCount > 0 && (
                    <div className="flex justify-between items-center text-emerald-800 bg-emerald-50/80 px-2.5 py-1.5 rounded-lg border border-emerald-200/70 text-xs">
                      <span className="font-semibold">
                        Niños de 0 a 2 años ({infantsCount} {infantsCount === 1 ? 'niño' : 'niños'})
                      </span>
                      <span className="font-extrabold">$0 (No pagan)</span>
                    </div>
                  )}
                  <div className="text-[11px] text-emerald-900 bg-emerald-50/50 border border-emerald-200/60 rounded-lg px-2.5 py-1.5 font-medium">
                    Aclaración: Los niños de 0 a 2 años no pagan ($0). La tarifa nocturna aplica únicamente a mayores y menores de 3 a 17 años.
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Subtotal ({nights} {nights === 1 ? 'noche' : 'noches'})
                    </span>
                    <span className="font-semibold text-slate-800">{formatCurrency(subtotal)}</span>
                  </div>

                  {hasDiscount && (
                    <div className="flex justify-between text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100">
                      <span className="flex items-center gap-1 text-xs">
                        <Sparkles className="w-3.5 h-3.5" />
                        Bonificación 3+ noches ({discountPercentage}%)
                      </span>
                      <span>-{formatCurrency(stayDiscountAmount)}</span>
                    </div>
                  )}

                  {/* Espacio para Cupón de Descuento */}
                  <div className="pt-2 pb-1 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Ticket className="w-3.5 h-3.5 text-purple-600" />
                        <span>¿Tenés un cupón de descuento?</span>
                      </label>
                      {appliedCoupon && (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-[11px] font-semibold text-red-500 hover:text-red-700 hover:underline cursor-pointer"
                        >
                          Quitar cupón
                        </button>
                      )}
                    </div>

                    {!appliedCoupon ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => {
                            setCouponInput(e.target.value.toUpperCase());
                            setCouponError(null);
                          }}
                          placeholder="Ingresá tu código"
                          className="flex-1 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Aplicar
                        </button>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-purple-50/80 border border-purple-200 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-purple-700 shrink-0" />
                          <div className="text-xs">
                            <span className="font-mono font-bold text-purple-950">
                              {appliedCoupon.code}
                            </span>
                            <span className="ml-1.5 font-bold text-purple-700">
                              (-{appliedCoupon.discountPercentage}% OFF)
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-purple-900">
                          -{formatCurrency(couponDiscountAmount)}
                        </span>
                      </div>
                    )}

                    {couponError && (
                      <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{couponError}</span>
                      </p>
                    )}
                    {couponSuccess && (
                      <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3 shrink-0" />
                        <span>{couponSuccess}</span>
                      </p>
                    )}
                  </div>

                  {appliedCoupon && (
                    <div className="flex justify-between text-purple-700 font-semibold bg-purple-50 px-2.5 py-1.5 rounded-lg border border-purple-100 text-xs">
                      <span className="flex items-center gap-1">
                        <Ticket className="w-3.5 h-3.5" />
                        Descuento Cupón {appliedCoupon.code} ({appliedCoupon.discountPercentage}%)
                      </span>
                      <span className="font-bold">-{formatCurrency(couponDiscountAmount)}</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                    <div>
                      <span className="text-base font-bold text-slate-900 block">Total Estadía:</span>
                      {totalDiscountAmount > 0 && (
                        <span className="text-[11px] font-bold text-emerald-700">
                          ¡Ahorrás {formatCurrency(totalDiscountAmount)} en total!
                        </span>
                      )}
                    </div>
                    <span className="text-2xl font-black text-[#4D7080]">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>

                  {/* 50% deposit breakdown */}
                  <div className="p-3.5 rounded-xl bg-[#F8F6F0] border border-slate-200/80 space-y-2 text-xs">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>Seña del 50% (para reservar):</span>
                      <span className="text-emerald-700">{formatCurrency(depositAmount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Saldo restante al ingreso:</span>
                      <span>{formatCurrency(balanceDue)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons: CONFIRMAR SOLICITUD DE RESERVA o ABANDONAR RESERVA */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleAbandonReservation}
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-rose-50 text-rose-700 hover:text-rose-800 border border-rose-300 hover:border-rose-400 font-bold rounded-xl shadow-2xs transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
              >
                <Ban className="w-4 h-4" />
                <span>{isSubmitting ? 'Procesando...' : 'ABANDONAR RESERVA'}</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmReservation}
                className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
              >
                <FileCheck className="w-5 h-5" />
                <span>{isSubmitting ? 'Registrando solicitud...' : 'CONFIRMAR SOLICITUD DE RESERVA'}</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Confirmación & Datos de Transferencia */}
        {step === 3 && confirmedReservation && (
          <div className="bg-[#FBF8F3] rounded-3xl p-6 sm:p-10 shadow-xl border border-emerald-300/80 print:p-0 print:border-none print:shadow-none animate-in fade-in duration-300">
            <div className="text-center space-y-3 mb-8">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <FileCheck className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#4D7080]">
                ¡Solicitud Registrada con Éxito!
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Código de Reserva: <span className="text-[#4D7080]">{confirmedReservation.code}</span>
              </h3>
              <p className="text-sm text-slate-600 max-w-xl mx-auto">
                Para confirmar definitivamente tu lugar en Pasaje Montes, transferí el 50% de seña y enviale el comprobante a Rodrigo Sanz vía WhatsApp.
              </p>
            </div>

            {/* Voucher Details Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 mb-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-6 border-b border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Titular</span>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{confirmedReservation.guestName}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Fechas</span>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {confirmedReservation.checkIn} al {confirmedReservation.checkOut}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Estadía & Huéspedes</span>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">
                    {confirmedReservation.nights} noche(s) · {confirmedReservation.guestsCount} pers.
                  </p>
                  {confirmedReservation.departmentLabel && (
                    <span className="block text-[11px] font-semibold text-[#4D7080] mt-0.5">
                      {confirmedReservation.departmentLabel}
                    </span>
                  )}
                  {confirmedReservation.adultsCount !== undefined && (
                    <span className="block text-[10px] text-slate-500 mt-0.5">
                      {confirmedReservation.adultsCount} May.
                      {confirmedReservation.minorsCount ? ` · ${confirmedReservation.minorsCount} Men. (3-17)` : ''}
                      {confirmedReservation.infantsCount ? ` · ${confirmedReservation.infantsCount} Niñ. (0-2 · $0)` : ''}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Total Estadía</span>
                  <p className="text-sm font-black text-[#4D7080] mt-0.5">
                    {formatCurrency(confirmedReservation.totalPrice)}
                  </p>
                  {confirmedReservation.couponCode && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 mt-1">
                      <Ticket className="w-2.5 h-2.5" /> Cupón: {confirmedReservation.couponCode}
                      {confirmedReservation.couponDiscount ? ` (-${formatCurrency(confirmedReservation.couponDiscount)})` : ''}
                    </span>
                  )}
                </div>
                {confirmedReservation.stayReason && (
                  <div className="sm:col-span-2 md:col-span-4 pt-1">
                    <span className="text-slate-400 font-medium text-[11px]">Motivo de estadía: </span>
                    <span className="font-semibold text-slate-800 text-xs">{confirmedReservation.stayReason}</span>
                  </div>
                )}
              </div>

              {/* Bank Details Box */}
              <div className="bg-[#F8F6F0] rounded-xl p-5 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#4D7080]" />
                    <h4 className="text-sm font-bold text-slate-900">
                      Datos Bancarios para la Seña del 50% ({formatCurrency(confirmedReservation.depositAmount)})
                    </h4>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    Seña: 50%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 block text-[10px]">ALIAS CBU</span>
                      <span className="font-mono font-bold text-slate-800 text-sm">
                        {BANK_DETAILS.alias}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(BANK_DETAILS.alias, 'alias')}
                      className="p-1.5 text-[#4D7080] hover:bg-slate-100 rounded-md transition-colors"
                      title="Copiar Alias"
                    >
                      {copiedField === 'alias' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 block text-[10px]">CBU</span>
                      <span className="font-mono font-bold text-slate-800 text-xs">
                        {BANK_DETAILS.cbu}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(BANK_DETAILS.cbu, 'cbu')}
                      className="p-1.5 text-[#4D7080] hover:bg-slate-100 rounded-md transition-colors"
                      title="Copiar CBU"
                    >
                      {copiedField === 'cbu' ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="text-slate-400 block text-[10px]">TITULAR</span>
                    <span className="font-bold text-slate-800">{BANK_DETAILS.titular}</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="text-slate-400 block text-[10px]">BANCO / ENTIDAD</span>
                    <span className="font-bold text-slate-800">{BANK_DETAILS.banco}</span>
                  </div>
                </div>
              </div>

              {/* Prominent Guía del Huésped Card */}
              <div className="bg-gradient-to-br from-[#4D7080]/10 via-[#4D7080]/5 to-amber-500/10 rounded-2xl p-5 sm:p-6 border border-[#4D7080]/25 flex flex-col md:flex-row items-center justify-between gap-5 shadow-xs">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#4D7080] text-white flex items-center justify-center shrink-0 shadow-md">
                    <BookOpen className="w-6 h-6 text-amber-300" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#4D7080] bg-[#4D7080]/15 px-2.5 py-0.5 rounded-full">
                        Importante para tu estadía
                      </span>
                    </div>
                    <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                      Reglamento, Uso de Artefactos & Recomendaciones de Cruz del Eje
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                      Tené a mano las normas de convivencia, cómo activar la climatización, instrucciones del termotanque, qué conocer y los mejores lugares para comer o pedir delivery.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="w-full md:w-auto px-7 py-3.5 bg-[#4D7080] hover:bg-[#395663] text-white font-black text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 border border-[#4D7080] hover:scale-[1.02] active:scale-[0.98]"
                >
                  <BookOpen className="w-4 h-4 text-amber-300" />
                  <span>GUÍA DEL HUÉSPED</span>
                </button>
              </div>
            </div>

            {/* Next Steps Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 print:hidden">
              <a
                href={generateWhatsAppMessage(confirmedReservation)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-7 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Send className="w-4 h-4" />
                <span>Confirmar por WhatsApp con Rodrigo</span>
              </a>

              <button
                type="button"
                onClick={() => setIsGuideOpen(true)}
                className="w-full sm:w-auto px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm"
              >
                <BookOpen className="w-4 h-4" />
                <span>GUÍA DEL HUÉSPED</span>
              </button>

              <button
                onClick={resetForm}
                className="w-full sm:w-auto px-5 py-3.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl border border-slate-300 shadow-sm transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                Hacer otra reserva
              </button>
            </div>

            {/* Note explaining voucher print availability in Consultar Mi Reserva */}
            <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center max-w-xl mx-auto print:hidden">
              <p className="text-xs text-slate-600 leading-relaxed">
                ℹ️ <strong>Voucher Definitivo:</strong> Una vez que envíes el comprobante de transferencia y Rodrigo confirme la seña del 50%, podrás imprimir o descargar tu voucher oficial con el sello de confirmación en la sección <strong>«Consultar Mi Reserva»</strong> usando tu código <strong>{confirmedReservation.code}</strong>.
              </p>
            </div>

            {/* Interactive Guest Guide Modal */}
            <GuestGuideModal
              isOpen={isGuideOpen}
              onClose={() => setIsGuideOpen(false)}
              reservationCode={confirmedReservation.code}
              guestName={confirmedReservation.guestName}
            />
          </div>
        )}
      </div>
    </section>
  );
};
