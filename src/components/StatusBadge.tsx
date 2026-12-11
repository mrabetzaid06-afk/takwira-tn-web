import type { MatchStatus, ReservationStatus } from '../types';

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const map: Record<ReservationStatus, { label: string; classes: string }> = {
    pending: {
      label: 'En attente',
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    confirmed: {
      label: 'Confirmée',
      classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    cancelled: {
      label: 'Annulée',
      classes: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    },
    rejected: {
      label: 'Refusée',
      classes: 'bg-red-50 text-red-800 border-red-200',
    },
    completed: {
      label: 'Terminée',
      classes: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  };

  const info = map[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${info.classes}`}
    >
      {info.label}
    </span>
  );
}

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const map: Record<MatchStatus, { label: string; classes: string }> = {
    open: {
      label: 'Ouvert',
      classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    full: {
      label: 'Complet',
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    cancelled: {
      label: 'Annulé',
      classes: 'bg-red-50 text-red-800 border-red-200',
    },
    completed: {
      label: 'Terminé',
      classes: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  };

  const info = map[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${info.classes}`}
    >
      {info.label}
    </span>
  );
}
