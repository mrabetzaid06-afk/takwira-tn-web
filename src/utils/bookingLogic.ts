import type {
  Field,
  FieldFilterOptions,
  FieldFormat,
  MatchStatus,
  Reservation,
  SkillLevel,
  SurfaceType,
} from '../types';

export function makeSlotKey(fieldId: string, date: string, timeSlot: string): string {
  return `${fieldId}_${date}_${timeSlot.replace(':', '')}`;
}

export function generateTimeSlots(openingHours: string = '08:00 - 23:00'): string[] {
  const match = openingHours.match(/(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})/);
  const startHour = match ? Math.max(6, Math.min(22, Number(match[1]))) : 8;
  const endHour = match ? Math.max(startHour + 1, Math.min(24, Number(match[3]))) : 23;

  const slots: string[] = [];
  for (let h = startHour; h < endHour; h += 1) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
  }
  return slots;
}

function slotHour(timeSlot: string): number {
  const [h] = timeSlot.split(':').map(Number);
  return Number.isFinite(h) ? h : 0;
}

export function isSlotOccupied(
  fieldId: string,
  date: string,
  timeSlot: string,
  durationHours: number,
  reservations: Pick<
    Reservation,
    'fieldId' | 'date' | 'timeSlot' | 'durationHours' | 'status'
  >[],
  extraBlockedSlotKeys: Set<string> = new Set()
): boolean {
  const reqStart = slotHour(timeSlot);
  const reqEnd = reqStart + Math.max(1, durationHours);

  for (let h = reqStart; h < reqEnd; h += 1) {
    const key = makeSlotKey(fieldId, date, `${String(h).padStart(2, '0')}:00`);
    if (extraBlockedSlotKeys.has(key)) {
      return true;
    }
  }

  return reservations.some((res) => {
    if (res.fieldId !== fieldId || res.date !== date) return false;
    if (res.status !== 'pending' && res.status !== 'confirmed') return false;
    const resStart = slotHour(res.timeSlot);
    const resEnd = resStart + Math.max(1, res.durationHours || 1);
    return reqStart < resEnd && resStart < reqEnd;
  });
}

export function calculateTotalPrice(pricePerHour: number, durationHours: number): number {
  const safePrice = Math.max(0, Number(pricePerHour) || 0);
  const safeDuration = Math.max(1, Math.min(4, Math.floor(Number(durationHours) || 1)));
  return Math.round(safePrice * safeDuration * 100) / 100;
}

export function canCancelReservation(status: Reservation['status']): boolean {
  return status === 'pending' || status === 'confirmed';
}

export function filterFields(fields: Field[], filters: FieldFilterOptions): Field[] {
  const q = filters.searchQuery.trim().toLowerCase();
  return fields.filter((field) => {
    if (filters.onlyAvailable && !field.isAvailable) return false;
    if (filters.city && filters.city !== 'Toutes' && field.city !== filters.city) return false;
    if (filters.format && filters.format !== 'Tous' && field.format !== filters.format) return false;
    if (filters.maxPrice !== null && field.pricePerHour > filters.maxPrice) return false;
    if (q) {
      const haystack = `${field.name} ${field.city} ${field.address} ${field.format}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function computeMatchStatus(
  currentPlayersCount: number,
  maxPlayers: number,
  existingStatus: MatchStatus
): MatchStatus {
  if (existingStatus === 'cancelled' || existingStatus === 'completed') {
    return existingStatus;
  }
  return currentPlayersCount >= maxPlayers ? 'full' : 'open';
}

export interface MatchFormInput {
  title: string;
  fieldId: string;
  date: string;
  timeSlot: string;
  maxPlayers: number;
  pricePerPlayer: number;
  skillLevel: SkillLevel;
  description: string;
}

export function validateMatchForm(input: MatchFormInput): string | null {
  if (!input.title || input.title.trim().length < 3 || input.title.trim().length > 100) {
    return 'Le titre du match doit contenir entre 3 et 100 caractères.';
  }
  if (!input.fieldId) {
    return 'Veuillez sélectionner un terrain.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return 'Veuillez choisir une date valide.';
  }
  if (!/^\d{2}:\d{2}$/.test(input.timeSlot)) {
    return 'Veuillez choisir un horaire valide.';
  }
  if (!Number.isInteger(input.maxPlayers) || input.maxPlayers < 4 || input.maxPlayers > 30) {
    return 'Le nombre de joueurs doit être compris entre 4 et 30.';
  }
  if (Number.isNaN(input.pricePerPlayer) || input.pricePerPlayer < 0 || input.pricePerPlayer > 500) {
    return 'Le prix par joueur doit être compris entre 0 et 500 TND.';
  }
  if (input.description.trim().length > 600) {
    return 'La description ne peut pas dépasser 600 caractères.';
  }
  return null;
}

export interface FieldFormInput {
  name: string;
  address: string;
  city: string;
  pricePerHour: number;
  format: FieldFormat;
  surfaceType: SurfaceType;
  maxPlayers: number;
  openingHours: string;
  description: string;
}

export function validateFieldForm(input: FieldFormInput): string | null {
  if (!input.name || input.name.trim().length < 3 || input.name.trim().length > 100) {
    return 'Le nom du terrain doit contenir entre 3 et 100 caractères.';
  }
  if (!input.address || input.address.trim().length < 4 || input.address.trim().length > 200) {
    return 'Veuillez renseigner une adresse complète (minimum 4 caractères).';
  }
  if (!input.city || input.city.trim().length < 2) {
    return 'Veuillez sélectionner une ville.';
  }
  if (Number.isNaN(input.pricePerHour) || input.pricePerHour < 10 || input.pricePerHour > 2000) {
    return 'Le tarif horaire doit être compris entre 10 et 2000 TND.';
  }
  if (!input.description || input.description.trim().length < 10 || input.description.trim().length > 1200) {
    return 'La description doit contenir entre 10 et 1200 caractères.';
  }
  if (!/^\d{2}:\d{2}\s*-\s*\d{2}:\d{2}$/.test(input.openingHours.trim())) {
    return "Les horaires doivent suivre le format HH:MM - HH:MM (ex: 08:00 - 23:00).";
  }
  return null;
}

export interface OwnerRevenueStats {
  confirmedRevenue: number;
  pendingRevenue: number;
  confirmedCount: number;
  pendingCount: number;
  totalReservations: number;
  acceptanceRate: number;
}

export function computeOwnerRevenueStats(reservations: Reservation[]): OwnerRevenueStats {
  let confirmedRevenue = 0;
  let pendingRevenue = 0;
  let confirmedCount = 0;
  let pendingCount = 0;
  let decidedCount = 0;

  for (const r of reservations) {
    if (r.status === 'confirmed' || r.status === 'completed') {
      confirmedRevenue += r.totalPrice;
      confirmedCount += 1;
      decidedCount += 1;
    } else if (r.status === 'pending') {
      pendingRevenue += r.totalPrice;
      pendingCount += 1;
    } else if (r.status === 'rejected') {
      decidedCount += 1;
    }
  }

  return {
    confirmedRevenue: Math.round(confirmedRevenue),
    pendingRevenue: Math.round(pendingRevenue),
    confirmedCount,
    pendingCount,
    totalReservations: reservations.length,
    acceptanceRate: decidedCount > 0 ? Math.round((confirmedCount / decidedCount) * 100) : 100,
  };
}

export function getUpcomingDates(daysCount: number = 7): { iso: string; label: string; shortDay: string; dayNum: string }[] {
  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  const result = [];
  const base = new Date();
  for (let i = 0; i < daysCount; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    result.push({
      iso,
      label: i === 0 ? "Aujourd'hui" : i === 1 ? 'Demain' : `${dayNames[d.getDay()]} ${d.getDate()} ${monthNames[d.getMonth()]}`,
      shortDay: dayNames[d.getDay()],
      dayNum: String(d.getDate()).padStart(2, '0'),
    });
  }
  return result;
}
