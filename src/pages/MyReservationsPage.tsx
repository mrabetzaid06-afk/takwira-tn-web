import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, PlusCircle, Search, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ReservationStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { Reservation, ReservationStatus } from '../types';
import { canCancelReservation } from '../utils/bookingLogic';

const STATUS_FILTERS: { value: 'all' | ReservationStatus; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'pending', label: 'En attente' },
  { value: 'confirmed', label: 'Confirmées' },
  { value: 'completed', label: 'Terminées' },
  { value: 'cancelled', label: 'Annulées' },
  { value: 'rejected', label: 'Refusées' },
];

export function MyReservationsPage() {
  const { user } = useAuth();
  const { reservations, cancelReservation } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [selectedDetails, setSelectedDetails] = useState<Reservation | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const myReservations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (r.userId !== user?.uid) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q) {
        const text = `${r.fieldName} ${r.fieldCity} ${r.date}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [reservations, user?.uid, statusFilter, search]);

  const handleCancel = async (res: Reservation) => {
    setCancellingId(res.id);
    setFeedback(null);
    try {
      await cancelReservation(res);
      setFeedback(`Réservation sur ${res.fieldName} (${res.date} ${res.timeSlot}) annulée.`);
      if (selectedDetails?.id === res.id) {
        setSelectedDetails({ ...res, status: 'cancelled' });
      }
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <AppShell
      title="Mes réservations"
      subtitle="Consulte et gère l’ensemble de tes réservations de terrains"
      action={
        <Link
          to="/booking"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Nouvelle réservation
        </Link>
      }
    >
      {feedback && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
          {feedback}
        </div>
      )}

      {/* Search & Status Filters */}
      <section className="bg-white border border-[#DCE5DF] rounded-2xl p-4 sm:p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="res-search" className="sr-only">
            Rechercher une réservation
          </label>
          <Search className="w-4 h-4 text-[#4B5E53] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="res-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par terrain, ville ou date..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === f.value
                  ? 'bg-[#0E5A36] text-white'
                  : 'bg-[#F7F9F8] text-[#4B5E53] hover:text-[#0F1713]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Reservations Table */}
      {myReservations.length === 0 ? (
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F1713] mb-2">
            Aucune réservation trouvée
          </h2>
          <p className="text-sm text-[#4B5E53] mb-5">
            Réserve ton prochain terrain en Tunisie pour suivre son statut ici.
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
          >
            Réserver un terrain
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE5DF] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5DF] bg-[#F7F9F8] text-xs font-semibold text-[#4B5E53]">
                  <th className="py-3.5 px-5">Terrain</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Heure</th>
                  <th className="py-3.5 px-4 text-right">Prix</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2EF] text-sm">
                {myReservations.map((res) => (
                  <tr key={res.id} className="hover:bg-[#F7F9F8]/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#0F1713]">{res.fieldName}</p>
                      <p className="text-xs text-[#4B5E53]">
                        {res.fieldCity}
                        {res.isDemoData ? ' · Démo' : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#0F1713] tabular-nums whitespace-nowrap">
                      {res.date}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#0F1713] tabular-nums whitespace-nowrap">
                      {res.timeSlot} ({res.durationHours}h)
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#0F1713] text-right tabular-nums whitespace-nowrap">
                      {res.totalPrice} TND
                    </td>
                    <td className="py-3.5 px-4">
                      <ReservationStatusBadge status={res.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedDetails(res)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:bg-[#EDF2EF]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Détails
                        </button>
                        {canCancelReservation(res.status) && (
                          <button
                            type="button"
                            disabled={cancellingId === res.id}
                            onClick={() => handleCancel(res)}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            {cancellingId === res.id ? '...' : 'Annuler'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedDetails && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="res-detail-title"
            className="bg-white border border-[#DCE5DF] rounded-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="res-detail-title" className="font-display text-lg font-bold text-[#0F1713]">
                  Détails de la réservation
                </h2>
                <p className="text-xs text-[#4B5E53] font-mono">{selectedDetails.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                aria-label="Fermer la fenêtre"
                className="p-1.5 rounded-lg text-[#4B5E53] hover:bg-[#EDF2EF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm border-y border-[#EDF2EF] py-4">
              <div className="flex justify-between">
                <span className="text-[#4B5E53]">Terrain</span>
                <span className="font-semibold text-[#0F1713]">{selectedDetails.fieldName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E53]">Ville</span>
                <span className="text-[#0F1713]">{selectedDetails.fieldCity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E53]">Date & Heure</span>
                <span className="font-mono text-[#0F1713] tabular-nums">
                  {selectedDetails.date} · {selectedDetails.timeSlot}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E53]">Durée</span>
                <span className="font-mono text-[#0F1713]">{selectedDetails.durationHours}h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5E53]">Montant total</span>
                <span className="font-mono font-bold text-[#0E5A36] tabular-nums">
                  {selectedDetails.totalPrice} TND
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#4B5E53]">Statut</span>
                <ReservationStatusBadge status={selectedDetails.status} />
              </div>
              {selectedDetails.notes && (
                <div className="pt-2">
                  <span className="block text-xs text-[#4B5E53] mb-1">Notes</span>
                  <p className="text-xs text-[#0F1713] bg-[#F7F9F8] p-2.5 rounded-lg">
                    {selectedDetails.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <Link
                to={`/fields/${selectedDetails.fieldId}`}
                className="px-4 py-2 rounded-xl border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:bg-[#EDF2EF]"
              >
                Voir le terrain
              </Link>
              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                className="px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B]"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
