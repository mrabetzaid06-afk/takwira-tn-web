import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ReservationStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { UserRole } from '../types';

const CITIES = ['Tunis', 'Ariana', 'La Marsa', 'Ben Arous', 'Manouba', 'Sousse'];
const POSITIONS = ['Gardien', 'Défenseur', 'Milieu central', 'Ailier', 'Attaquant', 'Polyvalent'];

export function UserProfilePage() {
  const { user, isDemoMode, updateProfileData, logout } = useAuth();
  const { reservations, matches, matchParticipants, resetDemoData } = useData();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Tunis');
  const [favoritePosition, setFavoritePosition] = useState(user?.favoritePosition || 'Milieu central');
  const [role, setRole] = useState<UserRole>(user?.role || 'player');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const myReservations = reservations.filter((r) => r.userId === user?.uid);
  const myMatchIds = new Set(
    matchParticipants.filter((p) => p.userId === user?.uid).map((p) => p.matchId)
  );
  const myMatches = matches.filter((m) => m.creatorId === user?.uid || myMatchIds.has(m.id));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) {
      setErrorMsg('Le nom complet doit contenir au moins 2 caractères.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      await updateProfileData({
        displayName: displayName.trim(),
        phone: phone.trim(),
        city,
        favoritePosition,
        role,
      });
      setSavedMsg('Profil mis à jour avec succès.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la mise à jour.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Mon profil"
      subtitle={user?.email || 'Paramètres personnels et historique'}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Profile Form */}
        <section className="lg:col-span-7 bg-white border border-[#DCE5DF] rounded-2xl p-6">
          <div className="flex items-center gap-4 pb-5 mb-5 border-b border-[#EDF2EF]">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-[#DCE5DF]"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#0E5A36] text-white flex items-center justify-center text-xl font-bold">
                {(user?.displayName || 'TK').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F1713]">
                {user?.displayName}
              </h2>
              <p className="text-xs text-[#4B5E53]">
                {user?.email} · {user?.role === 'owner' ? 'Propriétaire de terrain' : 'Joueur'}
              </p>
            </div>
          </div>

          {savedMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="p-name" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Nom complet
                </label>
                <input
                  id="p-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                />
              </div>

              <div>
                <label htmlFor="p-phone" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Numéro de téléphone
                </label>
                <input
                  id="p-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+216 22 000 000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="p-city" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Ville
                </label>
                <select
                  id="p-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="p-pos" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Poste favori
                </label>
                <select
                  id="p-pos"
                  value={favoritePosition}
                  onChange={(e) => setFavoritePosition(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="p-role" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Rôle du compte
                </label>
                <select
                  id="p-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                >
                  <option value="player">Joueur</option>
                  <option value="owner">Propriétaire</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] disabled:opacity-50"
              >
                {saving ? 'Sauvegarde...' : 'Enregistrer les modifications'}
              </button>

              <button
                type="button"
                onClick={() => logout()}
                className="px-4 py-2.5 rounded-xl border border-[#DCE5DF] text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713]"
              >
                Déconnexion
              </button>
            </div>
          </form>

          {isDemoMode && (
            <div className="mt-6 pt-5 border-t border-[#EDF2EF] flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#4B5E53]">
                Réinitialiser les données de démonstration locales aux valeurs d’origine.
              </p>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setSavedMsg('Données de démonstration réinitialisées.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EDF2EF] text-xs font-semibold text-[#0F1713] hover:bg-[#DCE5DF]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Réinitialiser la démo
              </button>
            </div>
          )}
        </section>

        {/* History Summary */}
        <aside className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-[#0F1713]">
                Historique des réservations ({myReservations.length})
              </h3>
              <Link to="/reservations" className="text-xs font-semibold text-[#0E5A36] hover:underline">
                Tout voir
              </Link>
            </div>
            {myReservations.length === 0 ? (
              <p className="text-xs text-[#4B5E53]">Aucune réservation enregistrée.</p>
            ) : (
              <div className="divide-y divide-[#EDF2EF]">
                {myReservations.slice(0, 4).map((r) => (
                  <div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F1713] truncate">{r.fieldName}</p>
                      <p className="text-[11px] font-mono text-[#4B5E53] tabular-nums">
                        {r.date} · {r.timeSlot}
                      </p>
                    </div>
                    <ReservationStatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-[#0F1713]">
                Historique des matchs ({myMatches.length})
              </h3>
              <Link to="/my-matches" className="text-xs font-semibold text-[#0E5A36] hover:underline">
                Tout voir
              </Link>
            </div>
            {myMatches.length === 0 ? (
              <p className="text-xs text-[#4B5E53]">Aucun match créé ou rejoint.</p>
            ) : (
              <div className="divide-y divide-[#EDF2EF]">
                {myMatches.slice(0, 4).map((m) => (
                  <Link
                    key={m.id}
                    to={`/matches/${m.id}`}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-[#F7F9F8] -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F1713] truncate">{m.title}</p>
                      <p className="text-[11px] font-mono text-[#4B5E53] tabular-nums">
                        {m.date} · {m.timeSlot}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-[#0E5A36] tabular-nums">
                      {m.currentPlayersCount}/{m.maxPlayers}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
