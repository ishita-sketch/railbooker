import { useEffect, useRef, useState } from 'react';
import { StationInfo } from '../types';
import { searchStations } from '../api/trains';

interface Props {
  label: string;
  value: string;
  onSelect: (code: string, label: string) => void;
  placeholder?: string;
}

export default function StationAutocomplete({ label, value, onSelect, placeholder }: Props) {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<StationInfo[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  // Guards against a slow earlier request overwriting the result of a more recent one.
  const requestIdRef = useRef(0);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  function handleChange(v: string) {
    setQuery(v);
    setSelected(false);
    setOpen(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    const trimmed = v.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const thisRequestId = ++requestIdRef.current;
    debounceRef.current = setTimeout(async () => {
      try {
        const stations = await searchStations(trimmed);
        if (thisRequestId === requestIdRef.current) {
          setResults(stations);
          setLoading(false);
        }
      } catch {
        if (thisRequestId === requestIdRef.current) {
          setResults([]);
          setLoading(false);
        }
      }
    }, 250);
  }

  const showDropdown = open && query.trim().length >= 2;

  return (
    <div className="relative">
      <label className="label-dark">{label}</label>
      <div className="relative mt-1">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>
        <input
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          placeholder={placeholder || 'City or station code'}
          className={`w-full rounded-md border py-2 pl-9 pr-8 text-sm uppercase text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 ${
            selected
              ? 'border-brand-500/50 bg-brand-500/10 focus:border-brand-500 focus:ring-brand-500'
              : 'border-slate-700 bg-slate-950/60 focus:border-brand-500 focus:ring-brand-500'
          }`}
        />
        {selected && (
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-brand-400">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        )}
      </div>

      {showDropdown && (
        <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-md border border-slate-800 bg-slate-900/95 shadow-xl shadow-black/40 backdrop-blur-sm">
          {loading && (
            <li className="px-3 py-2 text-sm text-slate-500">Searching…</li>
          )}
          {!loading && results.length === 0 && (
            <li className="px-3 py-2 text-sm text-slate-500">No matching stations</li>
          )}
          {!loading &&
            results.map((station) => (
              <li
                key={station.code}
                className="cursor-pointer px-3 py-2 text-sm text-slate-200 hover:bg-brand-500/10"
                onMouseDown={() => {
                  onSelect(station.code, `${station.name} (${station.code})`);
                  setQuery(`${station.name} (${station.code})`);
                  setSelected(true);
                  setOpen(false);
                }}
              >
                <span className="font-medium">{station.name}</span>{' '}
                <span className="text-slate-500">· {station.code} · {station.city}</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
