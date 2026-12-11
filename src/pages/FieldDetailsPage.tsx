import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Star,
  Users,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PitchImage } from '../components/PitchImage';
import { useData } from '../context/DataContext';
import { generateTimeSlots, getUpcomingDates, isSlotOccupied } from '../utils/bookingLogic';

export function FieldDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { fields, reservations } = useData();
  const field = fields.find((f) => f.id === id);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  if (!field) {
    return (
      <AppShell title="Terrain introuvable">
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#4B5E53] mb-4">
            Ce terrain n’existe pas ou a été supprimé.
          </p>
          <Link
            to="/fields"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux terrains
          </Link>
        </div>
      </AppShell>
    );
  }

  const today = getUpcomingDates(1)[0].iso;
  const slots = generateTimeSlots(field.openingHours);

  return (
    <AppShell
      title={field.name}
      subtitle={`${field.city} · ${field.format} · ${field.surfaceType}`}
      action={
        field.isAvailable ? (
          <Link
            to={`/booking/${field.id}`}
            className="px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] whitespace-nowrap"
          >
            Réserver ce terrain
          </Link>
        ) : undefined
      }
    >
      <div className="mb-5">
        <Link
          to="/fields"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713]"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au catalogue
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Photos, Description, Facilities, Reviews */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#DCE5DF] rounded-2xl overflow-hidden">
            <div className="aspect-[16/9] bg-[#0B120E]">
              <PitchImage
                src={field.photos[selectedPhotoIdx] || field.photos[0]}
                alt={field.name}
                label={field.name}
                className="w-full h-full object-cover"
              />
            </div>
            {field.photos.length > 1 && (
              <div className="p-3 flex items-center gap-3 overflow-x-auto border-t border-[#EDF2EF]">
                {field.photos.map((photo, idx) => (
                  <button
                    key={`${photo}-${idx}`}
                    type="button"
                    onClick={() => setSelectedPhotoIdx(idx)}
                    aria-label={`Photo ${idx + 1} de ${field.name}`}
                    className={`w-24 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${
                      selectedPhotoIdx === idx ? 'border-[#0E5A36]' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <PitchImage
                      src={photo}
                      alt={`${field.name} vue ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F1713]">
                  Présentation du complexe
                </h2>
                <p className="text-xs text-[#4B5E53] flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0E5A36]" />
                  {field.address}, {field.city}
                  <span className="font-mono text-[11px] text-[#6B7F73]">
                    ({field.lat.toFixed(4)}, {field.lng.toFixed(4)})
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F1713] tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                {field.rating.toFixed(1)}
                <span className="text-xs font-normal text-[#4B5E53]">
                  ({field.reviewCount} avis)
                </span>
              </div>
            </div>

            <p className="text-sm text-[#4B5E53] leading-relaxed">
              {field.description}
            </p>

            {field.isDemoData && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                Fiche de démonstration : les coordonnées et tarifs servent d’exemple pour Takwira TN.
              </p>
            )}

            <div className="pt-4 border-t border-[#EDF2EF]">
              <h3 className="text-sm font-bold text-[#0F1713] mb-3">
                Équipements disponibles
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {field.facilities.map((fac) => (
                  <div key={fac} className="flex items-center gap-2 text-xs text-[#0F1713]">
                    <CheckCircle2 className="w-4 h-4 text-[#0E5A36] shrink-0" />
                    <span>{fac}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Today's Preview Slots */}
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#0F1713]">
                Créneaux aujourd’hui ({today})
              </h2>
              <span className="text-xs text-[#4B5E53]">
                Vert = Libre · Gris = Occupé
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {slots.map((slot) => {
                const occupied = isSlotOccupied(field.id, today, slot, 1, reservations);
                return (
                  <Link
                    key={slot}
                    to={occupied || !field.isAvailable ? '#' : `/booking/${field.id}?date=${today}&slot=${slot}`}
                    onClick={(e) => {
                      if (occupied || !field.isAvailable) e.preventDefault();
                    }}
                    className={`py-2 px-3 rounded-xl border text-center font-mono text-xs font-semibold tabular-nums transition-colors ${
                      occupied || !field.isAvailable
                        ? 'bg-[#EDF2EF] border-[#DCE5DF] text-[#6B7F73] line-through cursor-not-allowed'
                        : 'bg-emerald-50 border-emerald-200 text-[#0E5A36] hover:bg-[#0E5A36] hover:text-white'
                    }`}
                  >
                    {slot}
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Reviews */}
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0F1713] mb-4">
              Avis des joueurs
            </h2>
            {!field.reviews || field.reviews.length === 0 ? (
              <p className="text-sm text-[#4B5E53]">
                Note moyenne de {field.rating.toFixed(1)}/5 basée sur {field.reviewCount} matchs disputés sur ce terrain.
              </p>
            ) : (
              <div className="divide-y divide-[#EDF2EF]">
                {field.reviews.map((rev) => (
                  <div key={rev.id} className="py-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#0F1713]">{rev.author}</span>
                      <span className="font-mono text-[#4B5E53]">{rev.date} · ★ {rev.rating}</span>
                    </div>
                    <p className="text-sm text-[#4B5E53]">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Summary Card */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-[#DCE5DF] rounded-2xl p-6 sticky top-24 space-y-5">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#EDF2EF]">
              <div>
                <p className="text-xs text-[#4B5E53]">Tarif horaire</p>
                <p className="font-mono text-3xl font-bold text-[#0F1713] tabular-nums">
                  {field.pricePerHour} <span className="text-base font-semibold">TND</span>
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                  field.isAvailable
                    ? 'bg-emerald-50 text-[#0E5A36] border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {field.isAvailable ? 'Ouvert aux réservations' : 'Indisponible'}
              </span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#4B5E53] flex items-center gap-2">
                  <Users className="w-4 h-4" /> Format
                </span>
                <span className="font-semibold text-[#0F1713]">
                  {field.format} ({field.maxPlayers} joueurs)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5E53] flex items-center gap-2">
                  <Clock className="w-4 h-4" /> Horaires
                </span>
                <span className="font-mono font-semibold text-[#0F1713] tabular-nums">
                  {field.openingHours}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5E53] flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Jours
                </span>
                <span className="font-semibold text-[#0F1713] text-xs">
                  {field.weeklyAvailability.join(', ')}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EDF2EF]">
              <p className="text-xs font-semibold text-[#0F1713] mb-1">
                Gestionnaire du complexe
              </p>
              <p className="text-sm text-[#4B5E53]">{field.ownerName}</p>
              {field.ownerPhone && (
                <p className="text-xs font-mono text-[#4B5E53] flex items-center gap-1.5 mt-1">
                  <Phone className="w-3.5 h-3.5" />
                  {field.ownerPhone}
                </p>
              )}
            </div>

            {field.isAvailable ? (
              <Link
                to={`/booking/${field.id}`}
                className="block w-full text-center py-3.5 px-4 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] transition-colors"
              >
                Réserver ce terrain
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="w-full py-3.5 px-4 rounded-xl bg-[#EDF2EF] text-[#6B7F73] text-sm font-semibold cursor-not-allowed"
              >
                Terrain temporairement indisponible
              </button>
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
