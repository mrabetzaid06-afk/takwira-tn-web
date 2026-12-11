import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PitchImage } from '../components/PitchImage';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  calculateTotalPrice,
  generateTimeSlots,
  getUpcomingDates,
  isSlotOccupied,
} from '../utils/bookingLogic';

export function BookingPage() {
  const { fieldId } = useParams<{ fieldId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isDemoMode } = useAuth();
  const {
    fields,
    reservations,
    blockedSlotKeysByField,
    firestoreEmptyFields,
    loadBlockedSlotsForField,
    createReservation,
  } = useData();

  const availableFields = useMemo(
    () => fields.filter((f) => f.isAvailable),
    [fields]
  );

  const upcomingDates = useMemo(() => getUpcomingDates(7), []);
  const initialFieldId =
    fieldId && fields.some((f) => f.id === fieldId)
      ? fieldId
      : availableFields[0]?.id || fields[0]?.id || '';

  const [selectedFieldId, setSelectedFieldId] = useState(initialFieldId);
  const [selectedDate, setSelectedDate] = useState(
    searchParams.get('date') || upcomingDates[0].iso
  );
  const [selectedSlot, setSelectedSlot] = useState(searchParams.get('slot') || '');
  const [durationHours, setDurationHours] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReservationId, setConfirmedReservationId] = useState<string | null>(null);

  const selectedField = fields.find((f) => f.id === selectedFieldId);

  useEffect(() => {
    if (selectedFieldId && selectedDate) {
      loadBlockedSlotsForField(selectedFieldId, selectedDate);
    }
  }, [selectedFieldId, selectedDate, loadBlockedSlotsForField]);

  const timeSlots = useMemo(
    () => generateTimeSlots(selectedField?.openingHours || '08:00 - 23:00'),
    [selectedField?.openingHours]
  );

  const blockedSet =
    blockedSlotKeysByField[`${selectedFieldId}_${selectedDate}`] || new Set<string>();

  const totalPrice = selectedField
    ? calculateTotalPrice(selectedField.pricePerHour, durationHours)
    : 0;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedField) {
      setErrorMsg('Veuillez sélectionner un terrain.');
      return;
    }
    if (!selectedField.isAvailable) {
      setErrorMsg('Ce terrain est actuellement indisponible.');
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Veuillez sélectionner un créneau horaire disponible.');
      return;
    }
    if (isSlotOccupied(selectedField.id, selectedDate, selectedSlot, durationHours, reservations, blockedSet)) {
      setErrorMsg('Ce créneau est déjà réservé. Veuillez choisir un autre horaire.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createReservation({
        field: selectedField,
        date: selectedDate,
        timeSlot: selectedSlot,
        durationHours,
        notes,
      });
      setConfirmedReservationId(created.id);
      setSelectedSlot('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Réserver un terrain"
      subtitle="Sélectionne ton terrain, la date et un créneau disponible"
    >
      {confirmedReservationId ? (
        <div className="max-w-xl mx-auto bg-white border border-[#DCE5DF] rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#0E5A36] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#0F1713] mb-2">
            {isDemoMode ? 'Réservation simulée enregistrée' : 'Demande de réservation envoyée'}
          </h2>
          <p className="text-sm text-[#4B5E53] mb-6">
            {isDemoMode
              ? 'Cette réservation de démonstration a été ajoutée à votre historique local pour simuler le parcours utilisateur.'
              : 'Votre demande a été enregistrée dans Firestore et transmise au propriétaire du terrain.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/reservations"
              className="px-5 py-2.5 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B]"
            >
              Voir mes réservations
            </Link>
            <button
              type="button"
              onClick={() => setConfirmedReservationId(null)}
              className="px-5 py-2.5 rounded-xl bg-[#EDF2EF] text-[#0F1713] text-sm font-semibold hover:bg-[#DCE5DF]"
            >
              Nouvelle réservation
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Step 1: Choose Field */}
            <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
              <label htmlFor="booking-field" className="block font-display text-base font-bold text-[#0F1713] mb-3">
                1. Choisir un terrain
              </label>
              <select
                id="booking-field"
                value={selectedFieldId}
                onChange={(e) => {
                  setSelectedFieldId(e.target.value);
                  setSelectedSlot('');
                  navigate(`/booking/${e.target.value}`, { replace: true });
                }}
                className="w-full px-3.5 py-3 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
              >
                {fields.map((f) => (
                  <option key={f.id} value={f.id} disabled={!f.isAvailable}>
                    {f.name} — {f.city} ({f.format}, {f.pricePerHour} TND/h)
                    {!f.isAvailable ? ' [Indisponible]' : ''}
                  </option>
                ))}
              </select>
            </section>

            {/* Step 2: Date & Duration */}
            <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-[#0F1713] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0E5A36]" />
                  2. Date et durée
                </h2>
                <div className="flex items-center gap-2">
                  {[1, 2].map((hr) => (
                    <button
                      key={hr}
                      type="button"
                      onClick={() => {
                        setDurationHours(hr);
                        setSelectedSlot('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        durationHours === hr
                          ? 'bg-[#0E5A36] text-white border-[#0E5A36]'
                          : 'bg-white text-[#4B5E53] border-[#DCE5DF] hover:border-[#0E5A36]'
                      }`}
                    >
                      {hr} heure{hr > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                {upcomingDates.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d.iso);
                      setSelectedSlot('');
                    }}
                    className={`py-2.5 px-2 rounded-xl border text-center transition-colors ${
                      selectedDate === d.iso
                        ? 'bg-[#0E5A36] text-white border-[#0E5A36]'
                        : 'bg-[#F7F9F8] text-[#0F1713] border-[#DCE5DF] hover:border-[#0E5A36]'
                    }`}
                  >
                    <span className="block text-[11px] opacity-80">{d.shortDay}</span>
                    <span className="block font-mono text-sm font-bold tabular-nums">{d.dayNum}</span>
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="custom-date" className="block text-xs font-semibold text-[#4B5E53] mb-1">
                  Ou sélectionner une autre date :
                </label>
                <input
                  id="custom-date"
                  type="date"
                  value={selectedDate}
                  min={upcomingDates[0].iso}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDate(e.target.value);
                      setSelectedSlot('');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl border border-[#DCE5DF] text-sm font-mono focus:outline-none focus:border-[#0E5A36]"
                />
              </div>
            </section>

            {/* Step 3: Time Slots */}
            <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-base font-bold text-[#0F1713] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0E5A36]" />
                  3. Choisir un créneau horaire
                </h2>
                <span className="text-xs text-[#4B5E53]">
                  Créneaux grisés déjà occupés
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {timeSlots.map((slot) => {
                  const occupied = isSlotOccupied(
                    selectedFieldId,
                    selectedDate,
                    slot,
                    durationHours,
                    reservations,
                    blockedSet
                  );
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={occupied}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2.5 px-3 rounded-xl border font-mono text-xs font-semibold tabular-nums transition-colors ${
                        occupied
                          ? 'bg-[#EDF2EF] border-[#DCE5DF] text-[#6B7F73] line-through cursor-not-allowed'
                          : active
                          ? 'bg-[#0E5A36] border-[#0E5A36] text-white'
                          : 'bg-white border-[#DCE5DF] text-[#0F1713] hover:border-[#0E5A36]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 4: Notes */}
            <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
              <label htmlFor="booking-notes" className="block font-display text-base font-bold text-[#0F1713] mb-2">
                4. Note pour le gérant (optionnel)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Demande de chasubles ou ballon supplémentaire..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
              />
            </section>
          </div>

          {/* Summary Column */}
          <aside className="lg:col-span-4">
            <div className="bg-white border border-[#DCE5DF] rounded-2xl p-6 sticky top-24 space-y-5">
              {selectedField && (
                <div className="flex items-center gap-3 pb-4 border-b border-[#EDF2EF]">
                  <div className="w-16 h-12 rounded-xl overflow-hidden shrink-0 bg-[#0B120E]">
                    <PitchImage
                      src={selectedField.photos[0]}
                      alt={selectedField.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F1713] truncate">
                      {selectedField.name}
                    </p>
                    <p className="text-xs text-[#4B5E53]">
                      {selectedField.city} · {selectedField.format}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#4B5E53]">Date</span>
                  <span className="font-mono font-semibold text-[#0F1713] tabular-nums">
                    {selectedDate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4B5E53]">Horaire</span>
                  <span className="font-mono font-semibold text-[#0F1713] tabular-nums">
                    {selectedSlot || 'Non sélectionné'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4B5E53]">Durée</span>
                  <span className="font-mono font-semibold text-[#0F1713] tabular-nums">
                    {durationHours} heure{durationHours > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#EDF2EF]">
                  <span className="font-bold text-[#0F1713]">Total à payer</span>
                  <span className="font-mono text-xl font-bold text-[#0E5A36] tabular-nums">
                    {totalPrice} TND
                  </span>
                </div>
              </div>

              {isDemoMode ? (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  Mode Démonstration : cette confirmation simule une réservation dans votre navigateur.
                </p>
              ) : firestoreEmptyFields ? (
                <p className="text-[11px] text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  Premier enregistrement Firestore : les terrains tunisiens seront automatiquement initialisés lors de la confirmation.
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting || !selectedSlot || !selectedField?.isAvailable}
                className="w-full py-3.5 px-4 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Validation en cours...' : 'Confirmer la réservation'}
              </button>
            </div>
          </aside>
        </form>
      )}
    </AppShell>
  );
}
