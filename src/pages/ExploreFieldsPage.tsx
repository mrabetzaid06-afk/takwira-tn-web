import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { FieldCard } from '../components/FieldCard';
import { useData } from '../context/DataContext';
import { filterFields } from '../utils/bookingLogic';

const CITIES = ['Toutes', 'Ariana', 'Tunis', 'La Marsa', 'Ben Arous', 'Manouba', 'Sousse'];
const FORMATS = ['Tous', '5v5', '6v6', '7v7'];

export function ExploreFieldsPage() {
  const { fields, loadingData } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState('Toutes');
  const [format, setFormat] = useState('Tous');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filtered = useMemo(
    () =>
      filterFields(fields, {
        searchQuery,
        city,
        format,
        maxPrice,
        onlyAvailable,
      }),
    [fields, searchQuery, city, format, maxPrice, onlyAvailable]
  );

  const resetFilters = () => {
    setSearchQuery('');
    setCity('Toutes');
    setFormat('Tous');
    setMaxPrice(null);
    setOnlyAvailable(false);
  };

  return (
    <AppShell
      title="Explorer les terrains"
      subtitle={`${filtered.length} terrain${filtered.length > 1 ? 's' : ''} trouvé${filtered.length > 1 ? 's' : ''} en Tunisie (catalogue de démonstration)`}
    >
      {/* Search & Filters Toolbar */}
      <section className="bg-white border border-[#DCE5DF] rounded-2xl p-4 sm:p-5 mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <label htmlFor="field-search" className="sr-only">
              Rechercher un terrain ou une ville
            </label>
            <Search className="w-4 h-4 text-[#4B5E53] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="field-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par ville, adresse ou nom..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="city-filter" className="sr-only">
              Filtrer par ville
            </label>
            <select
              id="city-filter"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'Toutes' ? 'Toutes les villes' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="price-filter" className="sr-only">
              Prix maximum par heure
            </label>
            <select
              id="price-filter"
              value={maxPrice === null ? '' : String(maxPrice)}
              onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : null)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
            >
              <option value="">Tous les prix</option>
              <option value="90">Max 90 TND/h</option>
              <option value="110">Max 110 TND/h</option>
              <option value="130">Max 130 TND/h</option>
              <option value="160">Max 160 TND/h</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F1713] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 accent-[#0E5A36] rounded"
              />
              Disponibles
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EDF2EF]">
          <div className="flex items-center gap-1.5 bg-[#F7F9F8] p-1 rounded-xl border border-[#DCE5DF]">
            {FORMATS.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  format === fmt
                    ? 'bg-[#0E5A36] text-white'
                    : 'text-[#4B5E53] hover:text-[#0F1713]'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          {(searchQuery || city !== 'Toutes' || format !== 'Tous' || maxPrice !== null || onlyAvailable) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </section>

      {loadingData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="bg-white border border-[#DCE5DF] rounded-2xl h-80 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F1713] mb-2">
            Aucun terrain ne correspond à vos critères
          </h2>
          <p className="text-sm text-[#4B5E53] mb-5">
            Essayez d’élargir votre recherche ou de réinitialiser les filtres sélectionnés.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B]"
          >
            Afficher tous les terrains
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((field) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
