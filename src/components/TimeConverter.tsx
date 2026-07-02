import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Copy, Check, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { UnitValue } from '../types';

type TimeUnit = keyof UnitValue;

const UNIT_LABELS: Record<TimeUnit, string> = {
  seconds: 'Seconds (s)',
  minutes: 'Minutes (min)',
  hours: 'Hours (h)',
  days: 'Days (d)',
  weeks: 'Weeks (wk)',
  months: 'Months (mo)',
  years: 'Years (yr)',
};

const UNIT_DESCRIPTIONS: Record<TimeUnit, string> = {
  seconds: 'Base SI unit of time',
  minutes: '60 seconds',
  hours: '60 minutes / 3,600 seconds',
  days: '24 hours / 1,440 minutes',
  weeks: '7 days / 168 hours',
  months: 'Approx. 30.44 days (average calendar month)',
  years: 'Approx. 365.24 days (Gregorian year standard)',
};

export default function TimeConverter() {
  const [inputValue, setInputValue] = useState<number>(1);
  const [inputUnit, setInputUnit] = useState<TimeUnit>('hours');
  const [results, setResults] = useState<UnitValue | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    convertUnits();
  }, [inputValue, inputUnit]);

  const convertUnits = () => {
    if (isNaN(inputValue)) {
      setResults(null);
      return;
    }

    // Convert input value to base unit (seconds)
    let seconds = 0;
    switch (inputUnit) {
      case 'seconds':
        seconds = inputValue;
        break;
      case 'minutes':
        seconds = inputValue * 60;
        break;
      case 'hours':
        seconds = inputValue * 3600;
        break;
      case 'days':
        seconds = inputValue * 86400;
        break;
      case 'weeks':
        seconds = inputValue * 604800;
        break;
      case 'months':
        seconds = inputValue * (30.436875 * 86400); // Gregorian month standard average
        break;
      case 'years':
        seconds = inputValue * (365.2425 * 86400); // Gregorian year average
        break;
    }

    // Convert from seconds to all other units
    setResults({
      seconds: seconds,
      minutes: seconds / 60,
      hours: seconds / 3600,
      days: seconds / 86400,
      weeks: seconds / 604800,
      months: seconds / (30.436875 * 86400),
      years: seconds / (365.2425 * 86400),
    });
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatNumberPrecise = (num: number) => {
    if (num === 0) return '0';
    // If it's a very large or small decimal, handle beautifully
    const absVal = Math.abs(num);
    if (absVal < 0.000001) {
      return num.toExponential(6);
    }
    if (absVal >= 1e12) {
      return num.toExponential(4);
    }

    // Otherwise format nicely up to 9 decimals, stripping trailing zeros
    const fixed = num.toFixed(9);
    return parseFloat(fixed).toString(); // parses string and automatically strips trailing zeros
  };

  return (
    <div id="time-converter" className="space-y-8">
      {/* Input section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
        {/* Value */}
        <div className="space-y-2 sm:col-span-2">
          <label className="text-xs font-black uppercase tracking-widest text-[#9A5A10] font-display">Enter Value</label>
          <input
            id="converter-value-input"
            type="number"
            value={inputValue === 0 ? '' : inputValue}
            onChange={(e) => {
              const val = e.target.value;
              setInputValue(val === '' ? 0 : parseFloat(val) || 0);
            }}
            placeholder="e.g., 24"
            className="w-full px-4 py-3 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#2A1405] font-mono text-sm focus:outline-none focus:border-[#F97316] transition-colors rounded-[8px] font-bold"
          />
        </div>

        {/* Source Unit */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-[#9A5A10] font-display">From Unit</label>
          <select
            id="converter-unit-select"
            value={inputUnit}
            onChange={(e) => setInputUnit(e.target.value as TimeUnit)}
            className="w-full px-4 py-3 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#2A1405] font-sans text-sm focus:outline-none focus:border-[#F97316] transition-colors rounded-[8px] font-black uppercase tracking-wider cursor-pointer [&>option]:bg-[#FFF8ED] [&>option]:text-[#2A1405]"
          >
            {Object.entries(UNIT_LABELS).map(([unit, label]) => (
              <option key={unit} value={unit}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of conversions */}
      {results ? (
        <div className="space-y-6">
          <h4 className="text-xs font-black text-[#9A5A10] uppercase tracking-[0.2em] font-display flex items-center gap-1.5">
            <ArrowLeftRight className="w-4 h-4 text-[#F97316]" /> Equivalent Conversions
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.keys(UNIT_LABELS) as TimeUnit[]).map((unit) => {
              const val = results[unit];
              const isCurrent = unit === inputUnit;
              const stringVal = formatNumberPrecise(val);

              return (
                <div
                  key={unit}
                  className={`border-2 rounded-[8px] p-4 transition-all flex justify-between items-center group relative shadow-[0_10px_24px_rgba(180,83,9,0.05)] ${
                    isCurrent
                      ? 'border-[#F59E0B] bg-gradient-to-br from-[#FFF3DB] to-[#FEF3C7]'
                      : 'border-[#F1CC96] bg-[#FFF8ED] hover:border-[#F59E0B]'
                  }`}
                >
                  <div className="space-y-1.5 max-w-[80%]">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase tracking-widest ${isCurrent ? 'text-[#C2410C]' : 'text-[#B45309]'}`}>
                        {UNIT_LABELS[unit]}
                      </span>
                      {isCurrent && (
                        <span className="text-[9px] bg-[#F97316] text-white px-1.5 py-0.5 rounded-[999px] font-black uppercase tracking-wider leading-none">
                          Source
                        </span>
                      )}
                    </div>
                    <div className="text-xl sm:text-2xl font-black font-mono text-[#2A1405] select-all overflow-x-auto whitespace-nowrap scrollbar-none leading-none">
                      {stringVal}
                    </div>
                    <div className="text-[10px] font-semibold text-[#B45309] uppercase tracking-wider">
                      {UNIT_DESCRIPTIONS[unit]}
                    </div>
                  </div>

                  <button
                    id={`copy-converter-${unit}-btn`}
                    onClick={() => handleCopy(stringVal, unit)}
                    className="p-1.5 text-[#B45309] hover:text-[#2A1405] rounded-[8px] hover:bg-[#FFF3DB] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer border border-transparent hover:border-[#F1CC96]"
                    title={`Copy ${unit}`}
                  >
                    {copiedKey === unit ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-start gap-2.5 p-4 bg-[#FFF3DB] border-2 border-[#F1CC96] text-[#9A5A10] text-[10px] rounded-[8px] font-black uppercase tracking-wider leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#F97316]" />
            <span>
              Note: Day conversion represents standard 24-hour cycles. Gregorian standard approximations of 30.4368 days per month and 365.2425 days per year are utilized to guarantee structural precision.
            </span>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-[#B45309] text-sm uppercase tracking-widest font-black">
          Please enter a numeric input value to convert.
        </div>
      )}
    </div>
  );
}
