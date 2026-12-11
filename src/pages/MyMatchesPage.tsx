import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, PlusCircle, Users } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { MatchStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export function MyMatchesPage() {
  const { user } = useAuth();
  const { matches, matchParticipants } = useData();

  const createdByMe = useMemo(
    () => matches.filter((m) => m.creatorId === user?.uid),
    [matches, user?.uid]
  );

  const joinedByMe = useMemo(() => {
    if (!user) return [];
    const joinedMatchIds = new Set(
      matchParticipants
        .filter((p) => p.userId === user.uid)
        .map((p) => p.matchId)
    );
    return matches.filter(
      (m) => joinedMatchIds.has(m.id) && m.creatorId !== user.uid
    );
  }, [matches, matchParticipants, user]);

  const renderMatchList = (list: typeof matches, emptyText: string) => {
    if (list.length === 0) {
      return (
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-8 text-center">
          <p className="text-sm text-[#4B5E53] mb-4">{emptyText}</p>
          <Link
            to="/matches"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
          >
            Explorer les matchs
          </Link>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {list.map((match) => {
          const spotsLeft = Math.max(0, match.maxPlayers - match.currentPlayersCount);
          return (
            <article
              key={match.id}
              className="bg-white border border-[#DCE5DF] rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-display text-base font-bold text-[#0F1713]">
                    {match.title}
                  </h3>
                  <MatchStatusBadge status={match.status} />
                </div>
                <p className="text-xs text-[#4B5E53] flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0E5A36]" />
                  {match.fieldName} ({match.fieldCity})
                </p>
                <p className="text-xs text-[#4B5E53] font-mono tabular-nums flex items-center gap-1.5 mb-4">
                  <Calendar className="w-3.5 h-3.5 text-[#0E5A36]" />
                  {match.date} · {match.timeSlot}
                </p>
              </div>

              <div className="pt-3 border-t border-[#EDF2EF] flex items-center justify-between">
                <div className="text-xs text-[#0F1713] flex items-center gap-1.5 tabular-nums">
                  <Users className="w-3.5 h-3.5 text-[#0E5A36]" />
                  <span>
                    {match.currentPlayersCount}/{match.maxPlayers} ·{' '}
                    <strong className="text-[#0E5A36]">{spotsLeft} libre{spotsLeft > 1 ? 's' : ''}</strong>
                  </span>
                </div>
                <Link
                  to={`/matches/${match.id}`}
                  className="px-3.5 py-1.5 rounded-xl bg-[#EDF2EF] text-xs font-semibold text-[#0F1713] hover:bg-[#DCE5DF]"
                >
                  Ouvrir
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  return (
    <AppShell
      title="Mes matchs"
      subtitle="Suis les matchs que tu organises et ceux auxquels tu participes"
      action={
        <Link
          to="/matches"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Trouver / Créer un match
        </Link>
      }
    >
      <div className="space-y-10">
        <section>
          <h2 className="font-display text-lg font-bold text-[#0F1713] mb-4">
            Matchs créés par moi ({createdByMe.length})
          </h2>
          {renderMatchList(createdByMe, "Vous n'avez pas encore organisé de match.")}
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-[#0F1713] mb-4">
            Matchs rejoints ({joinedByMe.length})
          </h2>
          {renderMatchList(joinedByMe, "Vous n'avez rejoint aucun match pour le moment.")}
        </section>
      </div>
    </AppShell>
  );
}
