import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, PlusCircle, ShieldAlert, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PitchImage } from '../components/PitchImage';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { Field, FieldFormat, SurfaceType } from '../types';
import { validateFieldForm } from '../utils/bookingLogic';

const CITIES = ['Ariana', 'Tunis', 'La Marsa', 'Ben Arous', 'Manouba', 'Sousse'];
const FORMATS: FieldFormat[] = ['5v5', '6v6', '7v7', '11v11'];
const SURFACES: SurfaceType[] = ['Gazon synthétique', 'Gazon naturel'];
const ALL_FACILITIES = ['Parking', 'Vestiaires', 'Douches', 'Éclairage LED', 'Buvette', 'Ballons fournis', 'Chasubles'];
const ALL_DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const PRESET_PHOTOS = [
  { label: 'Ariana Turf', url: '/src/assets/images/field_ariana_arena_1796935557341.jpg' },
  { label: 'La Marsa Sunset', url: '/src/assets/images/field_marsa_coastal_1796935557037.jpg' },
  { label: 'Tunis Nocturne', url: '/src/assets/images/field_tunis_night_1796935557533.jpg' },
  { label: 'Sousse Arena', url: '/src/assets/images/field_sousse_resort_1796935557379.jpg' },
  { label: 'Terrain Couvert', url: '/src/assets/images/field_indoor_cover_1796935557804.jpg' },
];

export function ManageFieldsPage() {
  const { user } = useAuth();
  const { fields, saveOwnerField, toggleFieldAvailability } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Ariana');
  const [pricePerHour, setPricePerHour] = useState(100);
  const [format, setFormat] = useState<FieldFormat>('5v5');
  const [surfaceType, setSurfaceType] = useState<SurfaceType>('Gazon synthétique');
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [openingHours, setOpeningHours] = useState('08:00 - 23:00');
  const [description, setDescription] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(PRESET_PHOTOS[0].url);
  const [facilities, setFacilities] = useState<string[]>(['Parking', 'Vestiaires', 'Éclairage LED']);
  const [weeklyAvailability, setWeeklyAvailability] = useState<string[]>(ALL_DAYS);
  const [isAvailable, setIsAvailable] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const myFields = useMemo(
    () => fields.filter((f) => f.ownerId === user?.uid),
    [fields, user?.uid]
  );

  const openAddModal = () => {
    setEditingField(null);
    setName('');
    setAddress('');
    setCity('Ariana');
    setPricePerHour(100);
    setFormat('5v5');
    setSurfaceType('Gazon synthétique');
    setMaxPlayers(10);
    setOpeningHours('08:00 - 23:00');
    setDescription('');
    setSelectedPhoto(PRESET_PHOTOS[0].url);
    setFacilities(['Parking', 'Vestiaires', 'Éclairage LED']);
    setWeeklyAvailability(ALL_DAYS);
    setIsAvailable(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (field: Field) => {
    setEditingField(field);
    setName(field.name);
    setAddress(field.address);
    setCity(field.city);
    setPricePerHour(field.pricePerHour);
    setFormat(field.format);
    setSurfaceType(field.surfaceType);
    setMaxPlayers(field.maxPlayers);
    setOpeningHours(field.openingHours);
    setDescription(field.description);
    setSelectedPhoto(field.photos[0] || PRESET_PHOTOS[0].url);
    setFacilities(field.facilities);
    setWeeklyAvailability(field.weeklyAvailability);
    setIsAvailable(field.isAvailable);
    setFormError(null);
    setModalOpen(true);
  };

  const toggleFacility = (fac: string) => {
    setFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateFieldForm({
      name,
      address,
      city,
      pricePerHour,
      format,
      surfaceType,
      maxPlayers,
      openingHours,
      description,
    });
    if (err) {
      setFormError(err);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await saveOwnerField(
        {
          name: name.trim(),
          address: address.trim(),
          city,
          lat: editingField?.lat || 36.85,
          lng: editingField?.lng || 10.18,
          photos: [selectedPhoto],
          pricePerHour,
          format,
          surfaceType,
          maxPlayers,
          facilities,
          openingHours: openingHours.trim(),
          weeklyAvailability: weeklyAvailability.length > 0 ? weeklyAvailability : ALL_DAYS,
          description: description.trim(),
          ownerPhone: user?.phone || '+216 20 000 000',
          isAvailable,
        },
        editingField?.id
      );
      setModalOpen(false);
    } catch (saveErr) {
      setFormError(saveErr instanceof Error ? saveErr.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Gérer mes terrains"
      subtitle={`${myFields.length} complexe${myFields.length > 1 ? 's' : ''} enregistré${myFields.length > 1 ? 's' : ''}`}
      action={
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Ajouter un terrain
        </button>
      }
    >
      {myFields.length === 0 ? (
        <div className="bg-white border border-[#DCE5DF] rounded-2xl p-12 text-center">
          <h2 className="font-display text-lg font-bold text-[#0F1713] mb-2">
            Vous n’avez pas encore ajouté de terrain
          </h2>
          <p className="text-sm text-[#4B5E53] mb-5">
            Ajoutez votre premier terrain avec ses tarifs horaires et équipements pour recevoir des réservations.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold"
          >
            Ajouter un terrain
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myFields.map((field) => (
            <article
              key={field.id}
              className="bg-white border border-[#DCE5DF] rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#0B120E]">
                <PitchImage
                  src={field.photos[0]}
                  alt={field.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-display text-base font-bold text-[#0F1713]">
                      {field.name}
                    </h3>
                    <span className="font-mono text-xs font-bold text-[#0E5A36] tabular-nums whitespace-nowrap">
                      {field.pricePerHour} TND/h
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5E53] mb-2">
                    {field.city} · {field.format} · {field.openingHours}
                  </p>
                  <p className="text-xs text-[#4B5E53] line-clamp-2">{field.description}</p>
                </div>

                <div className="pt-3 border-t border-[#EDF2EF] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFieldAvailability(field)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      field.isAvailable
                        ? 'bg-emerald-50 border-emerald-200 text-[#0E5A36]'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {field.isAvailable ? 'Disponible' : 'Indisponible'}
                  </button>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/fields/${field.id}`}
                      className="text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713]"
                    >
                      Voir
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(field)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCE5DF] text-xs font-semibold text-[#0F1713] hover:bg-[#EDF2EF]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Modifier
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Field Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="field-modal-title"
            className="bg-white border border-[#DCE5DF] rounded-2xl max-w-2xl w-full p-6 my-8"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 id="field-modal-title" className="font-display text-xl font-bold text-[#0F1713]">
                {editingField ? 'Modifier le terrain' : 'Ajouter un nouveau terrain'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-name" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Nom du terrain *
                  </label>
                  <input
                    id="f-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Carthage Arena"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                  />
                </div>
                <div>
                  <label htmlFor="f-city" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Ville *
                  </label>
                  <select
                    id="f-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="f-addr" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Adresse complète *
                </label>
                <input
                  id="f-addr"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Avenue de Carthage, Tunis"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="f-price" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Prix/h (TND)
                  </label>
                  <input
                    id="f-price"
                    type="number"
                    min={10}
                    max={2000}
                    value={pricePerHour}
                    onChange={(e) => setPricePerHour(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DCE5DF] text-sm font-mono focus:outline-none focus:border-[#0E5A36]"
                  />
                </div>
                <div>
                  <label htmlFor="f-fmt" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Format
                  </label>
                  <select
                    id="f-fmt"
                    value={format}
                    onChange={(e) => setFormat(e.target.value as FieldFormat)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DCE5DF] text-sm bg-white focus:outline-none focus:border-[#0E5A36]"
                  >
                    {FORMATS.map((fmt) => (
                      <option key={fmt} value={fmt}>{fmt}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-surf" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Surface
                  </label>
                  <select
                    id="f-surf"
                    value={surfaceType}
                    onChange={(e) => setSurfaceType(e.target.value as SurfaceType)}
                    className="w-full px-2.5 py-2.5 rounded-xl border border-[#DCE5DF] text-xs bg-white focus:outline-none focus:border-[#0E5A36]"
                  >
                    {SURFACES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-hours" className="block text-xs font-semibold text-[#0F1713] mb-1">
                    Horaires
                  </label>
                  <input
                    id="f-hours"
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="08:00 - 23:00"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DCE5DF] text-xs font-mono focus:outline-none focus:border-[#0E5A36]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0F1713] mb-2">
                  Photo du terrain
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_PHOTOS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setSelectedPhoto(preset.url)}
                      className={`rounded-xl overflow-hidden border-2 text-left ${
                        selectedPhoto === preset.url ? 'border-[#0E5A36]' : 'border-transparent opacity-75'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-14 object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#0F1713] mb-2">
                  Équipements
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_FACILITIES.map((fac) => (
                    <button
                      key={fac}
                      type="button"
                      onClick={() => toggleFacility(fac)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                        facilities.includes(fac)
                          ? 'bg-[#0E5A36] text-white border-[#0E5A36]'
                          : 'bg-white text-[#4B5E53] border-[#DCE5DF]'
                      }`}
                    >
                      {fac}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="f-desc" className="block text-xs font-semibold text-[#0F1713] mb-1">
                  Description *
                </label>
                <textarea
                  id="f-desc"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Décris la qualité du gazon, le stationnement et les services..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE5DF] text-sm focus:outline-none focus:border-[#0E5A36]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F1713]">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#0E5A36]"
                  />
                  Terrain ouvert aux réservations
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#DCE5DF] text-xs font-semibold text-[#0F1713]"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] disabled:opacity-50"
                  >
                    {submitting ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
