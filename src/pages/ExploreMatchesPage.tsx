import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, PlusCircle, Search, ShieldAlert, Users, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { MatchStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { MatchStatus, SkillLevel } from '../types';
import { getUpcomingDates, validateMatchForm } from '../utils/bookingLogic';

const SKILL_LEVELS: SkillLevel[] = ['Tous niveaux', 'Débutant', 'Intermédiaire', 'Confirmé'];

export function ExploreMatchesPage() {
  const { user } = useAuth();
  const { fields, matches, matchParticipants, createMatch, joinMatch, leaveMatch } = useData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | MatchStatus>('all');
  const [createOpen, setCreateOpen] = useState(false);

  const upcomingDates = useMemo(() => getUpcomingDates(7), []);
  const availableFields = useMemo(() => fields.filter((f) => f.isAvailable), [fields]);

  const [title, setTitle] = useState('');
  const [fieldId, setFieldId] = useState(availableFields[0]?.id || fields[0]?.id || '');
  const [date, setDate] = useState(upcomingDates[0].iso);
  const [timeSlot, setTimeSlot] = useState('20:00');
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [pricePerPlayer, setPricePerPlayer] = useState(10);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Tous niveaux');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filteredMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return matches.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (q) {
        const text = `${m.title} ${m.fieldName} ${m.fieldCity} ${m.skillLevel}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [matches, statusFilter, search]);

  const handleOpenCreate = () => {
    if (!user) {
      navigate('/login', { state: { from: '/matches' } });
      return;
    }
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateMatchForm({
      title,
      fieldId,
      date,
      timeSlot,
      maxPlayers,
      pricePerPlayer,
      skillLevel,
      description,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }
    const chosenField = fields.find((f) => f.id === fieldId);
    if (!chosenField) {
      setFormError('Terrain sélectionné introuvable.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const created = await createMatch({
        title,
        field: chosenField,
        date,
        timeSlot,
        maxPlayers,
        pricePerPlayer,
        skillLevel,
        description,
      });
      setCreateOpen(false);
      setTitle('');
      setDescription('');
      navigate(`/matches/${created.id}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Impossible de créer le match.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Explorer les matchs"
      subtitle="Rejoins une équipe existante ou organise ton propre match en Tunisie"
      action={
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Créer un match
        </button>
      }
    >
      {/* Filters */}
      <section className="bg-white border border-[#DCE5DF] rounded-2xl p-4 sm:p-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="match-search" className="sr-only">
            Rechercher un match
          </label>
          <Search className="w-4 h-4 text-[#4B5E53] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="match-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par ville, terrain ou niveau..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { value: 'all', label: 'Tous' },
            { value: 'open', label: 'Ouverts' },
            { value: 'full', label: 'Complets' },
            { value: 'completed', label: 'Terminés' },
            { value: 'cancelled', label: 'Annulés' },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatusFilter(item.value as 'all' | MatchStatus)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                statusFilter === item.value
                  ? 'bg-[#0E5A36] text-white'
                  : 'bg-[#F7F9F8] text-[#4B5E53] hover:text-[#0F1713]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {filteredMatches.length === 0 ? (
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F1713] mb-2">
            Aucun match trouvé
          </h2>
          <p className="text-sm text-[#4B5E53] mb-5">
            Lance un nouveau match sur le terrain de ton choix pour inviter d’autres joueurs.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
          >
            Créer un match
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match) => {
            const spotsLeft = Math.max(0, match.maxPlayers - match.currentPlayersCount);
            const hasJoined = Boolean(
              user &&
                matchParticipants.some(
                  (p) => p.matchId === match.id && p.userId === user.uid
                )
            );

            return (
              <article
                key={match.id}
                className="bg-white border border-[#DCE5DF] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-display text-base font-bold text-[#0F1713] leading-snug">
                      <Link to={`/matches/${match.id}`} className="hover:text-[#0E5A36]">
                        {match.title}
                      </Link>
                    </h3>
                    <MatchStatusBadge status={match.status} />
                  </div>

                  <p className="text-xs text-[#4B5E53] flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0E5A36] shrink-0" />
                    <span className="truncate">{match.fieldName} · {match.fieldCity}</span>
                  </p>
                  <p className="text-xs text-[#4B5E53] flex items-center gap-1.5 font-mono tabular-nums mb-3">
                    <Calendar className="w-3.5 h-3.5 text-[#0E5A36] shrink-0" />
                    {match.date} · {match.timeSlot}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B5E53] mb-3">
                    <span>{match.skillLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-[#0F1713] tabular-nums">
                      {match.pricePerPlayer > 0 ? `${match.pricePerPlayer} TND/joueur` : 'Gratuit'}
                    </span>
                    {match.isDemoData && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Démo</span>
                      </>
                    )}
                  </div>

                  {match.description && (
                    <p className="text-xs text-[#4B5E53] line-clamp-2 mb-4">
                      {match.description}
                    </p>
                  )}
                </div>

                <div className="pt-3.5 border-t border-[#EDF2EF] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0F1713] tabular-nums">
                      <Users className="w-3.5 h-3.5 text-[#0E5A36]" />
                      {match.currentPlayersCount}/{match.maxPlayers} joueurs
                    </span>
                    <span className="font-semibold text-[#0E5A36]">
                      {spotsLeft > 0 ? `${spotsLeft} place${spotsLeft > 1 ? 's' : ''} libre${spotsLeft > 1 ? 's' : ''}` : 'Complet'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/matches/${match.id}`}
                      className="flex-1 text-center py-2 px-3 rounded-xl border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:bg-[#EDF2EF]"
                    >
                      Détails
                    </Link>

                    {!user ? (
                      <Link
                        to="/login"
                        state={{ from: `/matches/${match.id}` }}
                        className="flex-1 text-center py-2 px-3 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B]"
                      >
                        Rejoindre
                      </Link>
                    ) : hasJoined && match.creatorId !== user.uid && (match.status === 'open' || match.status === 'full') ? (
                      <button
                        type="button"
                        onClick={() => leaveMatch(match)}
                        className="flex-1 py-2 px-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-100"
                      >
                        Quitter
                      </button>
                    ) : !hasJoined && match.status === 'open' ? (
                      <button
                        type="button"
                        onClick={() => joinMatch(match)}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B]"
                      >
                        Rejoindre
                      </button>
                    ) : (
                      <span className="flex-1 text-center py-2 px-3 rounded-xl bg-[#EDF2EF] text-xs font-semibold text-[#4B5E53]">
                        {hasJoined ? 'Inscrit' : 'Fermé'}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Match Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-match-title"
            className="bg-white border border-[#DCE5DF] rounded-2xl max-w-lg w-full p-6 my-8"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 id="create-match-title" className="font-display text-xl font-bold text-[#0F1713]">
                Créer un match
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[#4B5E53] hover:bg-[#EDF2EF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label htmlFor="m-title" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Titre du match *
                </label>
                <input
                  id="m-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Takwira du Jeudi Soir 5v5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                />
              </div>

              <div>
                <label htmlFor="m-field" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Terrain *
                </label>
                <select
                  id="m-field"
                  value={fieldId}
                  onChange={(e) => setFieldId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                >
                  {availableFields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.city} · {f.format})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="m-date" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Date *
                  </label>
                  <input
                    id="m-date"
                    type="date"
                    required
                    value={date}
                    min={upcomingDates[0].iso}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm font-mono focus:outline-none focus:border-[#0E5A36]"
                  />
                </div>
                <div>
                  <label htmlFor="m-time" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Heure *
                  </label>
                  <select
                    id="m-time"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm font-mono bg-white focus:outline-none focus:border-[#0E5A36]"
                  >
                    {['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="m-players" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Joueurs max
                  </label>
                  <input
                    id="m-players"
                    type="number"
                    min={4}
                    max={30}
                    value={maxPlayers}
                    onChange={(e) => setMaxPlayers(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DCE5DF] text-sm font-mono focus:outline-none focus:border-[#0E5A36]"
                  />
                </div>
                <div>
                  <label htmlFor="m-price" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Prix/joueur (TND)
                  </label>
                  <input
                    id="m-price"
                    type="number"
                    min={0}
                    max={500}
                    value={pricePerPlayer}
                    onChange={(e) => setPricePerPlayer(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DCE5DF] text-sm font-mono focus:outline-none focus:border-[#0E5A36]"
                  />
                </div>
                <div>
                  <label htmlFor="m-level" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Niveau
                  </label>
                  <select
                    id="m-level"
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-[#DCE5DF] text-xs bg-white focus:outline-none focus:border-[#0E5A36]"
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="m-desc" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Description
                </label>
                <textarea
                  id="m-desc"
                  rows={3}
                  maxLength={600}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Précise l’ambiance, l’équipement ou les postes recherchés..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#DCE5DF] text-xs font-semibold text-[#0F1713]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] disabled:opacity-50"
                >
                  {submitting ? 'Publication...' : 'Publier le match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
