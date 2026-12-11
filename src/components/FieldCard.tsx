import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import type { Field } from '../types';
import { PitchImage } from './PitchImage';

interface FieldCardProps {
  field: Field;
}

export function FieldCard({ field }: FieldCardProps) {
  return (
    <article className="group bg-white border border-[#DCE5DF] rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#0E5A36]/50">
      <Link to={`/fields/${field.id}`} className="block relative aspect-[4/3] overflow-hidden bg-[#0F1713]">
        <PitchImage
          src={field.photos[0]}
          alt={`${field.name} à ${field.city}`}
          label={field.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="w-3.5 h-3.5 text-emerald-300" />
            {field.city}
          </span>
          <span className="font-mono tabular-nums font-semibold">
            {field.pricePerHour} TND/h
          </span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-base font-bold text-[#0F1713] leading-snug">
            <Link to={`/fields/${field.id}`} className="hover:text-[#0E5A36] transition-colors">
              {field.name}
            </Link>
          </h3>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1713] tabular-nums shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            {field.rating.toFixed(1)}
          </span>
        </div>

        <p className="text-xs text-[#4B5E53] mb-3 truncate">{field.address}</p>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B5E53] mb-4">
          <span className="font-medium text-[#0F1713]">{field.format}</span>
          <span aria-hidden="true">·</span>
          <span>{field.surfaceType}</span>
          <span aria-hidden="true">·</span>
          <span className={field.isAvailable ? 'text-[#0E5A36] font-medium' : 'text-red-700 font-medium'}>
            {field.isAvailable ? 'Disponible' : 'Indisponible'}
          </span>
          {field.isDemoData && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#6B7F73]">Démo</span>
            </>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-[#EDF2EF] flex items-center justify-between gap-3">
          <Link
            to={`/fields/${field.id}`}
            className="text-xs font-semibold text-[#4B5E53] hover:text-[#0F1713] transition-colors whitespace-nowrap"
          >
            Voir les détails
          </Link>
          <Link
            to={field.isAvailable ? `/booking/${field.id}` : `/fields/${field.id}`}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              field.isAvailable
                ? 'bg-[#0E5A36] text-white hover:bg-[#0B472B]'
                : 'bg-[#EDF2EF] text-[#4B5E53] hover:bg-[#DCE5DF]'
            }`}
          >
            {field.isAvailable ? 'Réserver' : 'Consulter'}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
