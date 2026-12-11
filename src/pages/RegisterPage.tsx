import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, ShieldAlert, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

const TUNISIAN_CITIES = ['Tunis', 'Ariana', 'La Marsa', 'Ben Arous', 'Manouba', 'Sousse'];
const POSITIONS = ['Gardien', 'Défenseur', 'Milieu central', 'Ailier', 'Attaquant', 'Polyvalent'];

export function RegisterPage() {
  const { loginWithGoogle, loginDemo, firebaseAvailable, authError, clearAuthError } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Tunis');
  const [role, setRole] = useState<UserRole>('player');
  const [favoritePosition, setFavoritePosition] = useState('Milieu central');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): boolean => {
    clearAuthError();
    if (displayName.trim().length < 2) {
      setFormError('Veuillez saisir votre nom complet (minimum 2 caractères).');
      return false;
    }
    if (phone.trim() && phone.trim().length < 8) {
      setFormError('Veuillez saisir un numéro de téléphone tunisien valide.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleGoogleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await loginWithGoogle({
      displayName: displayName.trim(),
      role,
      city,
      phone: phone.trim(),
      favoritePosition,
    });
    setSubmitting(false);
    navigate(role === 'owner' ? '/owner' : '/dashboard');
  };

  const handleDemoSignup = () => {
    if (!validate()) return;
    loginDemo(role, {
      uid: `demo_${role}_${Date.now()}`,
      displayName: displayName.trim(),
      phone: phone.trim() || '+216 20 000 000',
      city,
      favoritePosition,
      email: `${displayName.trim().toLowerCase().replace(/\s+/g, '.')}@takwira-demo.tn`,
    });
    navigate(role === 'owner' ? '/owner' : '/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] py-10 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white border border-[#DCE5DF] rounded-2xl p-6 sm:p-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à l’accueil
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F1713] mb-2">
          Créer un compte Takwira TN
        </h1>
        <p className="text-sm text-[#4B5E53] mb-6">
          Choisis ton profil Joueur ou Propriétaire de terrain pour personnaliser ton espace.
        </p>

        {(formError || authError) && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{formError || authError}</span>
          </div>
        )}

        <form onSubmit={handleGoogleSignup} className="space-y-5">
          <div>
            <span className="block text-xs font-semibold text-[#0F1713] mb-2">
              Type de compte
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('player')}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-colors ${
                  role === 'player'
                    ? 'bg-[#0E5A36] text-white border-[#0E5A36]'
                    : 'bg-white text-[#0F1713] border-[#DCE5DF] hover:border-[#0E5A36]'
                }`}
              >
                <User className="w-4 h-4" />
                Joueur
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-colors ${
                  role === 'owner'
                    ? 'bg-[#0E5A36] text-white border-[#0E5A36]'
                    : 'bg-white text-[#0F1713] border-[#DCE5DF] hover:border-[#0E5A36]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                Propriétaire
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#0F1713] mb-1.5">
                Nom complet *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ex: Amine Ben Salah"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#0F1713] mb-1.5">
                Téléphone
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+216 22 000 000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-city" className="block text-xs font-semibold text-[#0F1713] mb-1.5">
                Ville / Gouvernorat
              </label>
              <select
                id="reg-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
              >
                {TUNISIAN_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-pos" className="block text-xs font-semibold text-[#0F1713] mb-1.5">
                Poste favori
              </label>
              <select
                id="reg-pos"
                value={favoritePosition}
                onChange={(e) => setFavoritePosition(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
              >
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={!firebaseAvailable || submitting}
              className="w-full py-3 px-4 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#0B472B] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Création en cours...' : 'Finaliser avec Google (Firestore)'}
            </button>

            <button
              type="button"
              onClick={handleDemoSignup}
              className="w-full py-3 px-4 rounded-xl bg-[#EDF2EF] text-[#0F1713] text-sm font-semibold hover:bg-[#DCE5DF] transition-colors"
            >
              Créer ce profil en Mode Démonstration local
            </button>
          </div>
        </form>

        <p className="text-xs text-[#4B5E53] mt-6 text-center">
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-[#0E5A36] hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
