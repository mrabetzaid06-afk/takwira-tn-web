import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { FieldCard } from '../components/FieldCard';
import { PitchImage } from '../components/PitchImage';

const HERO_IMG = '/src/assets/images/hero_takwira_pitch_1796935556453.jpg';

export function LandingPage() {
  const { user } = useAuth();
  const { fields } = useData();
  const featuredFields = fields.filter((f) => f.isAvailable).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#0F1713] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DCE5DF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-[#0F1713] whitespace-nowrap shrink-0"
          >
            Takwira TN
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5E53]" aria-label="Navigation">
            <Link to="/fields" className="hover:text-[#0E5A36] transition-colors whitespace-nowrap shrink-0">
              Terrains
            </Link>
            <Link to="/matches" className="hover:text-[#0E5A36] transition-colors whitespace-nowrap shrink-0">
              Matchs
            </Link>
            <a href="#comment-ca-marche" className="hover:text-[#0E5A36] transition-colors whitespace-nowrap shrink-0">
              Fonctionnement
            </a>
            <Link to="/register" className="hover:text-[#0E5A36] transition-colors whitespace-nowrap shrink-0">
              Propriétaires
            </Link>
          </nav>

          <div className="flex items-center shrink-0">
            <Link
              to={user ? (user.role === 'owner' ? '/owner' : '/dashboard') : '/login'}
              className="px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Mon espace' : 'Se connecter'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-[#0B120E] text-white overflow-hidden">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-emerald-300 mb-3">
                  Tunisie · Grand Tunis & Sahel
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-balance mb-5">
                  Réserve ton terrain. Trouve ton équipe. Joue au football.
                </h1>
                <p className="text-base text-white/80 leading-relaxed max-w-xl mb-8">
                  Takwira TN simplifie la réservation de terrains synthétiques et naturels en Tunisie, l’organisation de matchs entre amis et la gestion complète des complexes sportifs.
                </p>
                <div className="flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/fields"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
                  >
                    Trouver un terrain
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/matches"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white border border-white/20 text-sm font-semibold hover:bg-white/20 transition-colors whitespace-nowrap"
                  >
                    Rejoindre un match
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-white/15">
                  <PitchImage
                    src={HERO_IMG}
                    alt="Terrain de football illuminé en Tunisie au crépuscule"
                    label="Complexe Takwira TN"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B120E]/70 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Metric Strip below Hero Split */}
            <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  {fields.length} terrains
                </p>
                <p className="text-xs text-white/65 mt-1">
                  Ariana, Tunis, La Marsa, Ben Arous, Manouba, Sousse
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  5v5 · 6v6 · 7v7
                </p>
                <p className="text-xs text-white/65 mt-1">
                  Formats adaptés aux matchs entre amis
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  0 double résa
                </p>
                <p className="text-xs text-white/65 mt-1">
                  Verrouillage atomique par créneau horaire
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  70 – 160 TND
                </p>
                <p className="text-xs text-white/65 mt-1">
                  Tarifs horaires transparents en Dinar Tunisien
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Fields Section */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1713]">
                Terrains populaires en Tunisie
              </h2>
              <p className="text-sm text-[#4B5E53] mt-1">
                Exemples de démonstration prêts à être réservés selon vos disponibilités.
              </p>
            </div>
            <Link
              to="/fields"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E5A36] hover:text-[#0B472B] whitespace-nowrap"
            >
              Voir les {fields.length} terrains
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredFields.map((field) => (
              <FieldCard key={field.id} field={field} />
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="comment-ca-marche" className="bg-white border-y border-[#DCE5DF]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1713]">
                Comment fonctionne Takwira TN
              </h2>
              <p className="text-sm text-[#4B5E53] mt-2">
                De la recherche du terrain jusqu’au coup d’envoi, chaque étape est pensée pour éviter les appels interminables.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="pt-4 border-t-2 border-[#0E5A36]">
                <p className="font-mono text-xs font-semibold text-[#0E5A36] mb-2">
                  01. Recherche ciblée
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F1713] mb-2">
                  Choisis ta ville et ton format
                </h3>
                <p className="text-sm text-[#4B5E53] leading-relaxed">
                  Filtre par gouvernorat, tarif horaire en TND, surface et équipements (vestiaires, douches, parking, éclairage LED).
                </p>
              </div>

              <div className="pt-4 border-t-2 border-[#0E5A36]">
                <p className="font-mono text-xs font-semibold text-[#0E5A36] mb-2">
                  02. Créneau garanti
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F1713] mb-2">
                  Réserve en temps réel
                </h3>
                <p className="text-sm text-[#4B5E53] leading-relaxed">
                  Visualise les créneaux libres et occupés heure par heure. Chaque réservation verrouille le créneau pour bloquer les doublons.
                </p>
              </div>

              <div className="pt-4 border-t-2 border-[#0E5A36]">
                <p className="font-mono text-xs font-semibold text-[#0E5A36] mb-2">
                  03. Équipe complète
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F1713] mb-2">
                  Crée ou rejoins un match
                </h3>
                <p className="text-sm text-[#4B5E53] leading-relaxed">
                  Il te manque 2 ou 3 joueurs ? Publie ton match avec le niveau souhaité et suis l’inscription des participants en direct.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Split (Players vs Owners) */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-[#DCE5DF] rounded-2xl p-8">
              <div className="w-10 h-10 rounded-xl bg-[#EDF2EF] text-[#0E5A36] flex items-center justify-center mb-5">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0F1713] mb-3">
                Pour les joueurs et groupes d’amis
              </h3>
              <ul className="space-y-3 text-sm text-[#4B5E53]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0E5A36] shrink-0 mt-0.5" />
                  <span>Disponibilités claires sans multiplier les coups de téléphone.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0E5A36] shrink-0 mt-0.5" />
                  <span>Partage du coût par joueur transparent lors de la création de match.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0E5A36] shrink-0 mt-0.5" />
                  <span>Historique complet des réservations et annulation rapide si autorisée.</span>
                </li>
              </ul>
              <div className="mt-6">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E5A36] hover:underline"
                >
                  Créer un compte joueur
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="bg-[#0B120E] text-white rounded-2xl p-8">
              <div className="w-10 h-10 rounded-xl bg-[#0E5A36] text-white flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-bold mb-3">
                Pour les propriétaires de terrains
              </h3>
              <ul className="space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <CalendarCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Acceptation ou refus des demandes de réservation en un clic.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Gestion complète des fiches terrains, tarifs horaires et photos.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Trophy className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Suivi des revenus confirmés et taux d’occupation depuis un tableau dédié.</span>
                </li>
              </ul>
              <div className="mt-6">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:underline"
                >
                  Accéder à l’espace propriétaire
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-[#DCE5DF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-bold text-[#0F1713]">Takwira TN</p>
            <p className="text-xs text-[#4B5E53] mt-1">
              contact@takwira.tn · +216 71 000 000 · Tunis, Tunisie
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4B5E53]">
            <Link to="/fields" className="hover:text-[#0F1713]">Terrains</Link>
            <Link to="/matches" className="hover:text-[#0F1713]">Matchs</Link>
            <Link to="/login" className="hover:text-[#0F1713]">Connexion</Link>
            <Link to="/register" className="hover:text-[#0F1713]">Inscription</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
