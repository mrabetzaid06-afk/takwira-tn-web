import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTotalPrice,
  canCancelReservation,
  computeMatchStatus,
  computeOwnerRevenueStats,
  filterFields,
  generateTimeSlots,
  isSlotOccupied,
  makeSlotKey,
  validateFieldForm,
  validateMatchForm,
} from './bookingLogic';
import type { Field, Reservation } from '../types';

test('makeSlotKey produces valid ID without colons', () => {
  const key = makeSlotKey('field_ariana_01', '2026-12-15', '19:00');
  assert.equal(key, 'field_ariana_01_2026-12-15_1900');
  assert.match(key, /^[a-zA-Z0-9_\-]+$/);
});

test('generateTimeSlots parses opening hours accurately', () => {
  const slots = generateTimeSlots('18:00 - 22:00');
  assert.deepEqual(slots, ['18:00', '19:00', '20:00', '21:00']);
});

test('isSlotOccupied prevents double booking including multi-hour overlaps', () => {
  const existing: Pick<Reservation, 'fieldId' | 'date' | 'timeSlot' | 'durationHours' | 'status'>[] = [
    {
      fieldId: 'field_1',
      date: '2026-12-15',
      timeSlot: '18:00',
      durationHours: 2,
      status: 'confirmed',
    },
    {
      fieldId: 'field_1',
      date: '2026-12-15',
      timeSlot: '21:00',
      durationHours: 1,
      status: 'cancelled',
    },
  ];

  // Exact match and second hour of 2h booking must be blocked
  assert.equal(isSlotOccupied('field_1', '2026-12-15', '18:00', 1, existing), true);
  assert.equal(isSlotOccupied('field_1', '2026-12-15', '19:00', 1, existing), true);
  // 2h booking starting at 17:00 overlaps 18:00
  assert.equal(isSlotOccupied('field_1', '2026-12-15', '17:00', 2, existing), true);
  // 17:00 for 1h is free
  assert.equal(isSlotOccupied('field_1', '2026-12-15', '17:00', 1, existing), false);
  // Cancelled booking at 21:00 does not block
  assert.equal(isSlotOccupied('field_1', '2026-12-15', '21:00', 1, existing), false);
});

test('calculateTotalPrice clamps duration and multiplies price', () => {
  assert.equal(calculateTotalPrice(95, 2), 190);
  assert.equal(calculateTotalPrice(120, 0), 120);
  assert.equal(calculateTotalPrice(100, 10), 400);
});

test('canCancelReservation only allows pending or confirmed', () => {
  assert.equal(canCancelReservation('pending'), true);
  assert.equal(canCancelReservation('confirmed'), true);
  assert.equal(canCancelReservation('cancelled'), false);
  assert.equal(canCancelReservation('completed'), false);
});

test('computeMatchStatus switches between open and full while preserving terminal states', () => {
  assert.equal(computeMatchStatus(10, 10, 'open'), 'full');
  assert.equal(computeMatchStatus(9, 10, 'full'), 'open');
  assert.equal(computeMatchStatus(9, 10, 'cancelled'), 'cancelled');
  assert.equal(computeMatchStatus(10, 10, 'completed'), 'completed');
});

test('filterFields filters by city, format, maxPrice, and search query', () => {
  const sampleFields: Field[] = [
    {
      id: 'f1',
      name: 'Terrain Football Ariana',
      address: 'Av. Habib Bourguiba',
      city: 'Ariana',
      lat: 36.86,
      lng: 10.19,
      photos: ['/img.jpg'],
      pricePerHour: 90,
      format: '5v5',
      surfaceType: 'Gazon synthétique',
      maxPlayers: 10,
      facilities: ['Parking'],
      openingHours: '08:00 - 23:00',
      weeklyAvailability: ['Lun'],
      description: 'Terrain moderne à Ariana.',
      ownerId: 'o1',
      ownerName: 'Sami',
      rating: 4.8,
      reviewCount: 12,
      isAvailable: true,
      isDemoData: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'f2',
      name: 'Green Field La Marsa',
      address: 'Route de Gammarth',
      city: 'La Marsa',
      lat: 36.88,
      lng: 10.32,
      photos: ['/img2.jpg'],
      pricePerHour: 150,
      format: '7v7',
      surfaceType: 'Gazon synthétique',
      maxPlayers: 14,
      facilities: ['Parking'],
      openingHours: '08:00 - 23:00',
      weeklyAvailability: ['Lun'],
      description: 'Grand terrain à La Marsa.',
      ownerId: 'o2',
      ownerName: 'Karim',
      rating: 4.9,
      reviewCount: 20,
      isAvailable: false,
      isDemoData: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  ];

  assert.equal(
    filterFields(sampleFields, {
      searchQuery: 'ariana',
      city: 'Toutes',
      format: 'Tous',
      maxPrice: null,
      onlyAvailable: true,
    }).length,
    1
  );
  assert.equal(
    filterFields(sampleFields, {
      searchQuery: '',
      city: 'La Marsa',
      format: '7v7',
      maxPrice: 150,
      onlyAvailable: false,
    }).length,
    1
  );
});

test('validateMatchForm and validateFieldForm catch invalid inputs', () => {
  assert.ok(
    validateMatchForm({
      title: 'AB',
      fieldId: 'f1',
      date: '2026-12-15',
      timeSlot: '19:00',
      maxPlayers: 10,
      pricePerPlayer: 10,
      skillLevel: 'Tous niveaux',
      description: 'Match amical',
    })
  );
  assert.equal(
    validateMatchForm({
      title: 'Match du Jeudi Soir',
      fieldId: 'f1',
      date: '2026-12-15',
      timeSlot: '19:00',
      maxPlayers: 10,
      pricePerPlayer: 12,
      skillLevel: 'Intermédiaire',
      description: 'Ambiance conviviale, chasubles fournis.',
    }),
    null
  );
  assert.ok(
    validateFieldForm({
      name: 'Terrain Test',
      address: 'Rue de Tunis',
      city: 'Tunis',
      pricePerHour: 5,
      format: '5v5',
      surfaceType: 'Gazon synthétique',
      maxPlayers: 10,
      openingHours: '08:00 - 23:00',
      description: 'Un bon terrain de foot.',
    })
  );
});

test('computeOwnerRevenueStats totals confirmed and pending revenues', () => {
  const stats = computeOwnerRevenueStats([
    {
      id: 'r1',
      fieldId: 'f1',
      fieldName: 'A',
      fieldCity: 'Tunis',
      userId: 'u1',
      userName: 'U1',
      ownerId: 'o1',
      date: '2026-12-15',
      timeSlot: '19:00',
      durationHours: 1,
      totalPrice: 120,
      status: 'confirmed',
      slotKey: 'k1',
      isDemoData: true,
      createdAt: '',
      updatedAt: '',
    },
    {
      id: 'r2',
      fieldId: 'f1',
      fieldName: 'A',
      fieldCity: 'Tunis',
      userId: 'u2',
      userName: 'U2',
      ownerId: 'o1',
      date: '2026-12-16',
      timeSlot: '20:00',
      durationHours: 1,
      totalPrice: 90,
      status: 'pending',
      slotKey: 'k2',
      isDemoData: true,
      createdAt: '',
      updatedAt: '',
    },
  ]);

  assert.equal(stats.confirmedRevenue, 120);
  assert.equal(stats.pendingRevenue, 90);
  assert.equal(stats.confirmedCount, 1);
  assert.equal(stats.pendingCount, 1);
});
