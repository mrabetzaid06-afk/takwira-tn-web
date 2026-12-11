import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, PlusCircle, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ReservationStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { Reservation } from '../types';
import { computeOwnerRevenueStats } from '../utils/bookingLogic';

export function OwnerDashboardPage() {
  const { user } = useAuth();
  const { fields, reservations, updateReservationStatusByOwner } = useData();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const myFields = useMemo(
    () => fields.filter((f) => f.ownerId === user?.uid),
    [fields, user?.uid]
  );

  const ownerReservations = useMemo(
    () => reservations.filter((r) => r.ownerId === user?.uid),
    [reservations, user?.uid]
  );

  const stats = useMemo(
    () => computeOwnerRevenueStats(ownerReservations),
    [ownerReservations]
  );

  const handleDecision = async (
    res: Reservation,
    status: 'confirmed' | 'rejected' | 'completed'
  ) => {
    setBusyId(res.id);
    setFeedback(null);
    try {
      await updateReservationStatusByOwner(res, status);
      const label =
        status === 'confirmed'
          ? 'acceptée'
          : status === 'rejected'
          ? 'refusée'
          : 'marquée comme terminée';
      setFeedback(`Réservation de ${res.userName} (${res.fieldName}) ${label}.`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell
      title="Tableau Propriétaire"
      subtitle="Suivi de vos revenus, demandes de réservation et complexes sportifs"
      action={
        <Link
          to="/owner/fields"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Gérer mes terrains
        </Link>
      }
    >
      {feedback && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
          {feedback}
        </div>
      )}

      {/* Revenue KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Revenus confirmés</p>
          <p className="font-mono text-2xl font-bold text-[#0E5A36] tabular-nums mt-1">
            {stats.confirmedRevenue} TND
          </p>
          <p className="text-xs text-[#4B5E53] mt-1 tabular-nums">
            {stats.confirmedCount} réservation{stats.confirmedCount > 1 ? 's' : ''}
          </p>
        </div>

        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">En attente de validation</p>
          <p className="font-mono text-2xl font-bold text-[#0F1713] tabular-nums mt-1">
            {stats.pendingRevenue} TND
          </p>
          <p className="text-xs text-[#4B5E53] mt-1 tabular-nums">
            {stats.pendingCount} demande{stats.pendingCount > 1 ? 's' : ''}
          </p>
        </div>

        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Taux d’acceptation</p>
          <p className="font-mono text-2xl font-bold text-[#0F1713] tabular-nums mt-1">
            {stats.acceptanceRate}%
          </p>
          <p className="text-xs text-[#4B5E53] mt-1 tabular-nums">
            Sur {stats.totalReservations} demandes
          </p>
        </div>

        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Mes terrains actifs</p>
          <p className="font-mono text-2xl font-bold text-[#0F1713] tabular-nums mt-1">
            {myFields.filter((f) => f.isAvailable).length}/{myFields.length}
          </p>
          <Link to="/owner/fields" className="text-xs font-semibold text-[#0E5A36] hover:underline mt-1 inline-block">
            Ajouter ou modifier
          </Link>
        </div>
      </section>

      {/* Reservations Management Table */}
      <section className="bg-white border border-[#DCE5DF] rounded-2xl overflow-hidden mb-8">
        <div className="p-5 border-b border-[#DCE5DF] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F1713]">
              Demandes et réservations reçues
            </h2>
            <p className="text-xs text-[#4B5E53]">
              Accepte ou refuse les créneaux demandés sur tes terrains.
            </p>
          </div>
        </div>

        {ownerReservations.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4B5E53]">
            Aucune réservation reçue pour vos terrains pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE5DF] bg-[#F7F9F8] text-xs font-semibold text-[#4B5E53]">
                  <th className="py-3.5 px-5">Terrain</th>
                  <th className="py-3.5 px-4">Joueur</th>
                  <th className="py-3.5 px-4">Date & Heure</th>
                  <th className="py-3.5 px-4 text-right">Montant</th>
                  <th className="py-3.5 px-4">Statut</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2EF] text-sm">
                {ownerReservations.map((res) => (
                  <tr key={res.id} className="hover:bg-[#F7F9F8]/60">
                    <td className="py-3.5 px-5 font-semibold text-[#0F1713]">
                      {res.fieldName}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#4B5E53]">
                      {res.userName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#0F1713] tabular-nums whitespace-nowrap">
                      {res.date} · {res.timeSlot} ({res.durationHours}h)
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-bold text-right text-[#0F1713] tabular-nums whitespace-nowrap">
                      {res.totalPrice} TND
                    </td>
                    <td className="py-3.5 px-4">
                      <ReservationStatusBadge status={res.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {res.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === res.id}
                              onClick={() => handleDecision(res, 'confirmed')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Accepter
                            </button>
                            <button
                              type="button"
                              disabled={busyId === res.id}
                              onClick={() => handleDecision(res, 'rejected')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100 disabled:opacity-50"
                            >
                              <X className="w-3.5 h-3.5" />
                              Refuser
                            </button>
                          </>
                        )}
                        {res.status === 'confirmed' && (
                          <button
                            type="button"
                            disabled={busyId === res.id}
                            onClick={() => handleDecision(res, 'completed')}
                            className="px-3 py-1.5 rounded-lg border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:bg-[#EDF2EF]"
                          >
                            Marquer terminée
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  );
}
