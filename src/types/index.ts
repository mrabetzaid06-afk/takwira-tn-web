export type UserRole = 'player' | 'owner';

export type FieldFormat = '5v5' | '6v6' | '7v7' | '11v11';
export type SurfaceType = 'Gazon synthétique' | 'Gazon naturel';

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'rejected'
  | 'completed';

export type MatchStatus = 'open' | 'full' | 'cancelled' | 'completed';
export type SkillLevel = 'Tous niveaux' | 'Débutant' | 'Intermédiaire' | 'Confirmé';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  role: UserRole;
  city?: string;
  favoritePosition?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FieldReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Field {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  photos: string[];
  pricePerHour: number;
  format: FieldFormat;
  surfaceType: SurfaceType;
  maxPlayers: number;
  facilities: string[];
  openingHours: string;
  weeklyAvailability: string[];
  description: string;
  ownerId: string;
  ownerName: string;
  ownerPhone?: string;
  rating: number;
  reviewCount: number;
  reviews?: FieldReview[];
  isAvailable: boolean;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  fieldId: string;
  fieldName: string;
  fieldCity: string;
  userId: string;
  userName: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  durationHours: number;
  totalPrice: number;
  status: ReservationStatus;
  notes?: string;
  slotKey: string;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FootballMatch {
  id: string;
  title: string;
  fieldId: string;
  fieldName: string;
  fieldCity: string;
  creatorId: string;
  creatorName: string;
  date: string;
  timeSlot: string;
  maxPlayers: number;
  currentPlayersCount: number;
  pricePerPlayer: number;
  skillLevel: SkillLevel;
  description: string;
  status: MatchStatus;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MatchParticipant {
  id: string;
  matchId: string;
  userId: string;
  userName: string;
  position?: string;
  joinedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'reservation' | 'match' | 'system';
  read: boolean;
  createdAt: string;
}

export interface FieldFilterOptions {
  searchQuery: string;
  city: string;
  format: string;
  maxPrice: number | null;
  onlyAvailable: boolean;
}
