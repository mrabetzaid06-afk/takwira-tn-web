import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  Compass,
  Database,
  PlusCircle,
  Trophy,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { FieldCard } from '../components/FieldCard';
import { MatchStatusBadge, ReservationStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export function HomeDashboardPage() {
  const { user, isDemoMode } = useAuth();
  const {
    fields,
    reservations,
    matches,
    notifications,
    firestoreEmptyFields,
    importDemoFieldsToFirestore,
    markNotificationRead,
  } = useData();
  const [seeding, setSeeding] = useState(false);
  const [seedFeedback, setSeedFeedback] = useState<string | null>(null);

  const availableFields = fields.filter((f) => f.isAvailable);
  const myUpcomingReservations = reservations.filter(
    (r) =>
      r.userId === user?.uid &&
      (r.status === 'pending' || r.status === 'confirmed')
  );
  const upcomingMatches = matches.filter(
    (m) => m.status === 'open' || m.status === 'full'
  );
  const myNotifications = notifications.filter((n) => n.userId === user?.uid);

  const handleSeedFirestore = async () => {
    setSeeding(true);
    setSeedFeedback(null);
    try {
      const res = await importDemoFieldsToFirestore();
      setSeedFeedback(
        res.alreadySeeded
          ? 'Les terrains de démonstration sont déjà présents dans Firestore.'
          : `${res.importedCount} terrains tunisiens importés avec succès dans Firestore.`
      );
    } catch (err) {
      setSeedFeedback(err instanceof Error ? err.message : 'Erreur lors de l’importation.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <AppShell
      title={`Bonjour, ${user?.displayName || 'Joueur'}`}
      subtitle={`${user?.city || 'Tunisie'} · Prêt pour ta prochaine takwira`}
      action={
        <Link
          to="/booking"
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] transition-colors whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          <span className="sm:hidden">Réserver</span>
          <span className="hidden sm:inline">Réserver un terrain</span>
        </Link>
      }
    >
      {/* Firestore initial seed prompt if authenticated in live mode with empty fields */}
      {!isDemoMode && firestoreEmptyFields && (
        <div className="mb-6 p-4 rounded-2xl bg-white border border-[#DCE5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#0E5A36] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#0F1713]">
                Base Firestore prête — Importer les 16 terrains tunisiens
              </p>
              <p className="text-xs text-[#4B5E53]">
                Les terrains affichés proviennent de l’aperçu local. Cliquez pour les enregistrer une fois dans Firestore sans doublons.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedFirestore}
            className="px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] disabled:opacity-50 whitespace-nowrap"
          >
            {seeding ? 'Importation...' : 'Importer dans Firestore'}
          </button>
        </div>
      )}

      {seedFeedback && (
        <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
          {seedFeedback}
        </div>
      )}

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Terrains disponibles</p>
          <p className="font-mono text-2xl font-bold text-[#0F1713] tabular-nums mt-1">
            {availableFields.length}
          </p>
          <Link to="/fields" className="text-xs font-semibold text-[#0E5A36] hover:underline mt-2 inline-block">
            Explorer le catalogue
          </Link>
        </div>

        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Réservations à venir</p>
          <p className="font-mono text-2xl font-bold text-[#0F1713] tabular-nums mt-1">
            {myUpcomingReservations.length}
          </p>
          <Link to="/reservations" className="text-xs font-semibold text-[#0E5A36] hover:underline mt-2 inline-block">
            Gérer mes réservations
          </Link>
        </div>

        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Matchs ouverts</p>
          <p className="font-mono text-2xl font-bold text-[#0F1713] tabular-nums mt-1">
            {upcomingMatches.filter((m) => m.status === 'open').length}
          </p>
          <Link to="/matches" className="text-xs font-semibold text-[#0E5A36] hover:underline mt-2 inline-block">
            Trouver une équipe
          </Link>
        </div>

        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-5">
          <p className="text-xs font-medium text-[#4B5E53]">Accès rapide</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              to="/matches"
              className="px-2.5 py-1.5 rounded-lg bg-[#EDF2EF] text-xs font-semibold text-[#0F1713] hover:bg-[#DCE5DF]"
            >
              Créer un match
            </Link>
            <Link
              to="/profile"
              className="px-2.5 py-1.5 rounded-lg bg-[#EDF2EF] text-xs font-semibold text-[#0F1713] hover:bg-[#DCE5DF]"
            >
              Mon profil
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Split: Upcoming Reservations & Matches + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
        <div className="lg:col-span-7 space-y-6">
          {/* Upcoming Reservations */}
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarCheck className="w-4 h-4 text-[#0E5A36] shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-bold text-[#0F1713] truncate">
                  Mes prochaines réservations
                </h2>
              </div>
              <Link to="/reservations" className="text-xs font-semibold text-[#0E5A36] hover:underline whitespace-nowrap shrink-0">
                Tout voir
              </Link>
            </div>

            {myUpcomingReservations.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#4B5E53] mb-3">
                  Aucune réservation prévue pour le moment.
                </p>
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
                >
                  Réserver un terrain
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#EDF2EF]">
                {myUpcomingReservations.slice(0, 4).map((res) => (
                  <div key={res.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F1713] truncate">
                        {res.fieldName}
                      </p>
                      <p className="text-xs text-[#4B5E53] font-mono tabular-nums mt-0.5">
                        {res.date} · {res.timeSlot} ({res.durationHours}h) · {res.totalPrice} TND
                      </p>
                    </div>
                    <ReservationStatusBadge status={res.status} />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Matches */}
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#0E5A36]" />
                <h2 className="font-display text-lg font-bold text-[#0F1713]">
                  Matchs à venir
                </h2>
              </div>
              <Link to="/matches" className="text-xs font-semibold text-[#0E5A36] hover:underline">
                Explorer
              </Link>
            </div>

            <div className="divide-y divide-[#EDF2EF]">
              {upcomingMatches.slice(0, 4).map((match) => (
                <Link
                  key={match.id}
                  to={`/matches/${match.id}`}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#F7F9F8] -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F1713] truncate">
                      {match.title}
                    </p>
                    <p className="text-xs text-[#4B5E53] mt-0.5">
                      {match.fieldName} ({match.fieldCity}) ·{' '}
                      <span className="font-mono tabular-nums">{match.date} {match.timeSlot}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono font-semibold text-[#0F1713] tabular-nums">
                      {match.currentPlayersCount}/{match.maxPlayers}
                    </span>
                    <MatchStatusBadge status={match.status} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Recent Activity / Notifications */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-4 h-4 text-[#0E5A36]" />
              <h2 className="font-display text-base sm:text-lg font-bold text-[#0F1713]">
                Activité récente
              </h2>
            </div>

            {myNotifications.length === 0 ? (
              <p className="text-sm text-[#4B5E53] py-6">
                Aucune notification récente. Vos confirmations de réservation et invitations apparaîtront ici.
              </p>
            ) : (
              <div className="divide-y divide-[#EDF2EF]">
                {myNotifications.slice(0, 6).map((n) => (
                  <div key={n.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-sm ${n.read ? 'font-medium text-[#4B5E53]' : 'font-semibold text-[#0F1713]'}`}>
                        {n.title}
                      </p>
                      <p className="text-xs text-[#4B5E53] mt-0.5">{n.message}</p>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="text-[11px] font-semibold text-[#0E5A36] hover:underline shrink-0"
                      >
                        Lu
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Available Fields Preview */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#0E5A36]" />
            <h2 className="font-display text-lg font-bold text-[#0F1713]">
              Terrains recommandés
            </h2>
          </div>
          <Link
            to="/fields"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E5A36] hover:underline"
          >
            Voir tous les terrains
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableFields.slice(0, 3).map((field) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
      </section>
    </AppShell>
  );
}
