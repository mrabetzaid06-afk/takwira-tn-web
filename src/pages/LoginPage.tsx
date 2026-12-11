import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, ShieldAlert, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PitchImage } from '../components/PitchImage';

const SIDE_IMG = '/src/assets/images/field_tunis_night_1796935557533.jpg';

export function LoginPage() {
  const { loginWithGoogle, loginDemo, firebaseAvailable, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    clearAuthError();
    await loginWithGoogle();
    setSubmitting(false);
    navigate(from || '/dashboard');
  };

  const handleDemoLogin = (role: 'player' | 'owner') => {
    loginDemo(role);
    if (from && (role === 'owner' || !from.startsWith('/owner'))) {
      navigate(from);
    } else {
      navigate(role === 'owner' ? '/owner' : '/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-6 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        <div className="max-w-md w-full mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713] mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l’accueil
          </Link>

          <h1 className="font-display text-3xl font-bold text-[#0F1713] mb-2">
            Connexion à Takwira TN
          </h1>
          <p className="text-sm text-[#4B5E53] mb-8">
            Accède à tes réservations, organise tes matchs ou gère tes complexes sportifs en Tunisie.
          </p>

          {authError && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {/* Primary Firebase Authentication */}
          <div className="bg-white border border-[#DCE5DF] rounded-2xl p-6 mb-6">
            <h2 className="text-sm font-bold text-[#0F1713] mb-1">
              Compte connecté (Firebase Auth)
            </h2>
            <p className="text-xs text-[#4B5E53] mb-4">
              Authentification sécurisée via Google avec persistance Firestore en temps réel.
            </p>
            <button
              type="button"
              disabled={!firebaseAvailable || submitting}
              onClick={handleGoogleLogin}
              className="w-full py-3 px-4 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Connexion en cours...' : 'Continuer avec Google'}
            </button>
          </div>

          {/* Separated Demo Mode */}
          <div className="bg-[#EDF2EF] border border-[#DCE5DF] rounded-2xl p-6">
            <h2 className="text-sm font-bold text-[#0F1713] mb-1">
              Mode Démonstration (simulation locale)
            </h2>
            <p className="text-xs text-[#4B5E53] mb-4">
              Explore toutes les fonctionnalités immédiatement avec des données tunisiennes préchargées. Les actions démo restent locales dans votre navigateur.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('player')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:border-[#0E5A36] transition-colors"
              >
                <User className="w-4 h-4 text-[#0E5A36]" />
                Joueur Démo
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('owner')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:border-[#0E5A36] transition-colors"
              >
                <Building2 className="w-4 h-4 text-[#0E5A36]" />
                Propriétaire Démo
              </button>
            </div>
          </div>

          <p className="text-xs text-[#4B5E53] mt-6 text-center">
            Nouveau sur Takwira TN ?{' '}
            <Link to="/register" className="font-semibold text-[#0E5A36] hover:underline">
              Créer un profil
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-6 relative bg-[#0B120E]">
        <PitchImage
          src={SIDE_IMG}
          alt="Match nocturne à Tunis"
          label="Takwira TN"
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B120E] via-[#0B120E]/30 to-transparent flex flex-col justify-end p-12 text-white">
          <p className="font-display text-2xl font-bold max-w-md leading-snug">
            « Réserve ton créneau à Ariana, La Marsa, Tunis ou Sousse en moins de 30 secondes. »
          </p>
        </div>
      </div>
    </div>
  );
}
