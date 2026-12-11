import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, ShieldAlert, Trophy, Users } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { MatchStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const POSITIONS = ['Polyvalent', 'Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

export function MatchDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { matches, matchParticipants, joinMatch, leaveMatch, cancelMatch } = useData();
  const [selectedPosition, setSelectedPosition] = useState('Polyvalent');
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const match = matches.find((m) => m.id === id);

  if (!match) {
    return (
      <AppShell title="Match introuvable">
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#4B5E53] mb-4">Ce match n’existe plus.</p>
          <Link
            to="/matches"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
          >
            Retour aux matchs
          </Link>
        </div>
      </AppShell>
    );
  }

  const participants = matchParticipants.filter((p) => p.matchId === match.id);
  const isJoined = Boolean(user && participants.some((p) => p.userId === user.uid));
  const isCreator = Boolean(user && match.creatorId === user.uid);
  const spotsLeft = Math.max(0, match.maxPlayers - match.currentPlayersCount);

  const handleJoin = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/matches/${match.id}` } });
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      await joinMatch(match, selectedPosition);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erreur lors de l’inscription.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    setBusy(true);
    setActionError(null);
    try {
      await leaveMatch(match);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    try {
      await cancelMatch(match);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell
      title={match.title}
      subtitle={`${match.fieldName} · ${match.fieldCity}`}
    >
      <div className="mb-5">
        <Link
          to="/matches"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713]"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux matchs
        </Link>
      </div>

      {actionError && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <MatchStatusBadge status={match.status} />
                <span className="text-xs text-[#4B5E53]">
                  Organisé par <strong className="text-[#0F1713]">{match.creatorName}</strong>
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#0E5A36] tabular-nums">
                {match.pricePerPlayer > 0 ? `${match.pricePerPlayer} TND / joueur` : 'Gratuit'}
              </span>
            </div>

            <p className="text-sm text-[#4B5E53] leading-relaxed">
              {match.description || 'Match amical ouvert aux joueurs inscrits.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EDF2EF] text-sm">
              <div>
                <p className="text-xs text-[#4B5E53] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0E5A36]" /> Terrain
                </p>
                <Link
                  to={`/fields/${match.fieldId}`}
                  className="font-semibold text-[#0F1713] hover:text-[#0E5A36] mt-0.5 inline-block"
                >
                  {match.fieldName}
                </Link>
              </div>
              <div>
                <p className="text-xs text-[#4B5E53] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#0E5A36]" /> Date & Heure
                </p>
                <p className="font-mono font-semibold text-[#0F1713] tabular-nums mt-0.5">
                  {match.date} · {match.timeSlot}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4B5E53] flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#0E5A36]" /> Niveau
                </p>
                <p className="font-semibold text-[#0F1713] mt-0.5">{match.skillLevel}</p>
              </div>
            </div>
          </section>

          {/* Participants List */}
          <section className="bg-white border border-[#DCE5DF] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#0F1713] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#0E5A36]" />
                Participants ({match.currentPlayersCount}/{match.maxPlayers})
              </h2>
              <span className="text-xs font-semibold text-[#0E5A36]">
                {spotsLeft} place{spotsLeft > 1 ? 's' : ''} restante{spotsLeft > 1 ? 's' : ''}
              </span>
            </div>

            {participants.length === 0 ? (
              <p className="text-sm text-[#4B5E53]">
                Aucun participant détaillé enregistré pour le moment.
              </p>
            ) : (
              <div className="divide-y divide-[#EDF2EF]">
                {participants.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#EDF2EF] text-[#0E5A36] flex items-center justify-center text-xs font-bold">
                        {p.userName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#0F1713]">
                          {p.userName}
                          {p.userId === match.creatorId && (
                            <span className="ml-2 text-[11px] font-medium text-[#0E5A36]">
                              (Organisateur)
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-[#4B5E53]">{p.position || 'Polyvalent'}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Action Sidebar */}
        <aside className="lg:col-span-4">
          <div className="bg-white border border-[#DCE5DF] rounded-2xl p-6 sticky top-24 space-y-5">
            <div>
              <p className="text-xs text-[#4B5E53]">Places disponibles</p>
              <p className="font-mono text-3xl font-bold text-[#0F1713] tabular-nums mt-1">
                {spotsLeft}{' '}
                <span className="text-sm font-normal text-[#4B5E53]">
                  / {match.maxPlayers} joueurs
                </span>
              </p>
            </div>

            {!isJoined && match.status === 'open' && (
              <div>
                <label htmlFor="join-pos" className="block text-xs font-semibold text-[#0F1713] mb-1.5">
                  Ton poste pour ce match
                </label>
                <select
                  id="join-pos"
                  value={selectedPosition}
                  onChange={(e) => setSelectedPosition(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                >
                  {POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2.5">
              {!isJoined && match.status === 'open' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleJoin}
                  className="w-full py-3 px-4 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] disabled:opacity-50"
                >
                  {busy ? 'Inscription...' : 'Rejoindre le match'}
                </button>
              )}

              {isJoined && !isCreator && (match.status === 'open' || match.status === 'full') && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleLeave}
                  className="w-full py-3 px-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-100 disabled:opacity-50"
                >
                  {busy ? 'Mise à jour...' : 'Quitter le match'}
                </button>
              )}

              {isCreator && (match.status === 'open' || match.status === 'full') && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCancel}
                  className="w-full py-3 px-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-100 disabled:opacity-50"
                >
                  Annuler ce match
                </button>
              )}

              {(match.status === 'cancelled' || match.status === 'completed') && (
                <p className="text-xs text-center text-[#4B5E53] py-2">
                  Ce match est {match.status === 'cancelled' ? 'annulé' : 'terminé'}.
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
