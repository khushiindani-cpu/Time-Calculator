import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Minus, Copy, Check, Info } from 'lucide-react';
import { motion } from 'motion/react';

export default function TimeAdjuster() {
  const [startDateStr, setStartDateStr] = useState<string>(() => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const [operation, setOperation] = useState<'add' | 'subtract'>('add');

  // Individual unit adjustments
  const [years, setYears] = useState<number>(0);
  const [months, setMonths] = useState<number>(0);
  const [weeks, setWeeks] = useState<number>(0);
  const [days, setDays] = useState<number>(0);
  const [hours, setHours] = useState<number>(0);
  const [minutes, setMinutes] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);

  const [resultDate, setResultDate] = useState<Date | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    calculateAdjustment();
  }, [startDateStr, operation, years, months, weeks, days, hours, minutes, seconds]);

  const calculateAdjustment = () => {
    const start = new Date(startDateStr);
    if (isNaN(start.getTime())) {
      setResultDate(null);
      return;
    }

    const direction = operation === 'add' ? 1 : -1;
    const result = new Date(start.getTime());

    // Order matters to avoid intermediate month boundary overflows
    result.setFullYear(result.getFullYear() + (years * direction));
    result.setMonth(result.getMonth() + (months * direction));
    result.setDate(result.getDate() + ((weeks * 7 + days) * direction));
    result.setHours(result.getHours() + (hours * direction));
    result.setMinutes(result.getMinutes() + (minutes * direction));
    result.setSeconds(result.getSeconds() + (seconds * direction));

    setResultDate(result);
  };

  const handleSetCurrent = () => {
    const now = new Date();
    now.setSeconds(0, 0);
    const offset = now.getTimezoneOffset();
    const localNow = new Date(now.getTime() - offset * 60 * 1000);
    setStartDateStr(localNow.toISOString().slice(0, 16));
  };

  const clearAdjustments = () => {
    setYears(0);
    setMonths(0);
    setWeeks(0);
    setDays(0);
    setHours(0);
    setMinutes(0);
    setSeconds(0);
  };

  const handleCopy = () => {
    if (!resultDate) return;
    const formatted = resultDate.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const applyQuickOffset = (unit: 'days' | 'weeks' | 'months' | 'years', val: number, op: 'add' | 'subtract') => {
    setOperation(op);
    clearAdjustments();
    if (unit === 'days') setDays(val);
    if (unit === 'weeks') setWeeks(val);
    if (unit === 'months') setMonths(val);
    if (unit === 'years') setYears(val);
  };

  const formatFullDate = (d: Date) => {
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  };

  return (
    <div id="time-adjuster" className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        {/* Start DateTime */}
        <div className="space-y-2 md:col-span-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-black uppercase tracking-widest text-[#9A5A10] flex items-center gap-1.5 font-display">
              <Calendar className="w-3.5 h-3.5 text-[#F97316]" /> Reference Date & Time
            </label>
            <button
              id="adjuster-set-current-btn"
              onClick={handleSetCurrent}
              className="text-[10px] uppercase font-black tracking-widest text-[#C2410C] hover:text-[#7C2D12] transition-colors cursor-pointer"
            >
              Use Current
            </button>
          </div>
          <input
            id="adjuster-start-input"
            type="datetime-local"
            value={startDateStr}
            onChange={(e) => setStartDateStr(e.target.value)}
            className="w-full px-4 py-3 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#2A1405] font-mono text-sm focus:outline-none focus:border-[#F97316] transition-colors rounded-[8px]"
          />
        </div>

        {/* Operation */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-[#9A5A10] font-display block">Operation</label>
          <div className="flex border-2 border-[#F1CC96] p-1 bg-[#FFF8ED] rounded-[8px]">
            <button
              id="op-add-btn"
              onClick={() => setOperation('add')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-none text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                operation === 'add'
                  ? 'bg-[#F97316] text-white'
                  : 'text-[#9A5A10] hover:text-[#2A1405]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
            <button
              id="op-sub-btn"
              onClick={() => setOperation('subtract')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-none text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                operation === 'subtract'
                  ? 'bg-[#FACC15] text-[#7C2D12]'
                  : 'text-[#9A5A10] hover:text-[#2A1405]'
              }`}
            >
              <Minus className="w-3.5 h-3.5" /> Subtract
            </button>
          </div>
        </div>
      </div>

      {/* Adjustments Inputs */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-[10px] font-black text-[#9A5A10] uppercase tracking-widest font-display">
            Adjustable Time Units
          </h4>
          <button
            id="clear-adjustments-btn"
            onClick={clearAdjustments}
            className="text-[10px] uppercase font-black tracking-widest text-[#B45309] hover:text-[#2A1405] transition-colors cursor-pointer"
          >
            Reset Fields
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {[
            { label: 'Years', state: years, setter: setYears },
            { label: 'Months', state: months, setter: setMonths },
            { label: 'Weeks', state: weeks, setter: setWeeks },
            { label: 'Days', state: days, setter: setDays },
            { label: 'Hours', state: hours, setter: setHours },
            { label: 'Minutes', state: minutes, setter: setMinutes },
            { label: 'Seconds', state: seconds, setter: setSeconds },
          ].map((unit) => (
            <div key={unit.label} className="bg-[#FFF8ED] border border-[#F1CC96] hover:border-[#F59E0B] rounded-[8px] p-4 flex flex-col justify-between shadow-[0_10px_24px_rgba(180,83,9,0.05)]">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#B45309] mb-2 block">{unit.label}</span>
              <div className="flex items-center">
                <input
                  id={`adjust-input-${unit.label.toLowerCase()}`}
                  type="number"
                  min="0"
                  value={unit.state || ''}
                  onChange={(e) => unit.setter(Math.max(0, parseInt(e.target.value) || 0))}
                  placeholder="0"
                  className="w-full bg-transparent border-b border-transparent focus:border-[#F97316] text-lg font-bold font-mono text-[#2A1405] focus:outline-none pb-0.5"
                />
                <div className="flex flex-col ml-1 shrink-0">
                  <button
                    id={`inc-btn-${unit.label.toLowerCase()}`}
                    onClick={() => unit.setter((v) => v + 1)}
                    className="p-0.5 hover:bg-[#FFF3DB] text-[#B45309] hover:text-[#2A1405] rounded-[6px] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    id={`dec-btn-${unit.label.toLowerCase()}`}
                    onClick={() => unit.setter((v) => Math.max(0, v - 1))}
                    className="p-0.5 hover:bg-[#FFF3DB] text-[#B45309] hover:text-[#2A1405] rounded-[6px] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick offsets */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-[10px] uppercase font-black tracking-widest text-[#9A5A10] mr-1">Quick Presets:</span>
        {[
          { label: '+30 Days', unit: 'days', val: 30, op: 'add' },
          { label: '-30 Days', unit: 'days', val: 30, op: 'subtract' },
          { label: '+90 Days', unit: 'days', val: 90, op: 'add' },
          { label: '+1 Year', unit: 'years', val: 1, op: 'add' },
          { label: '+6 Months', unit: 'months', val: 6, op: 'add' },
          { label: '+12 Hours', unit: 'hours', val: 12, op: 'add' },
        ].map((p, idx) => (
          <button
            key={idx}
            id={`quick-preset-${idx}-btn`}
            onClick={() => applyQuickOffset(p.unit as any, p.val, p.op as any)}
            className="px-3 py-1.5 text-xxs font-black uppercase tracking-widest border-2 border-[#F1CC96] bg-[#FFF8ED] text-[#9A5A10] hover:text-[#2A1405] hover:border-[#F59E0B] transition-all cursor-pointer rounded-[999px]"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Adjustment Result */}
      {resultDate ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-[#FFF3DB] border-t-4 border-[#F97316] rounded-[10px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_16px_40px_rgba(217,119,6,0.08)]"
        >
          <div className="space-y-2">
            <h3 className="text-xs font-black text-[#9A5A10] uppercase tracking-[0.2em] font-display">
              Calculated Resulting Date
            </h3>
            <div className="text-2xl sm:text-4xl font-black text-[#7C2D12] font-display tracking-tight leading-tight uppercase">
              {formatFullDate(resultDate)}
            </div>
            <div className="text-sm font-semibold text-[#9A5A10] flex items-center gap-1.5 font-mono">
              <Clock className="w-4 h-4 text-[#F97316]" /> {formatTime(resultDate)}
              <span className="text-[9px] uppercase tracking-widest bg-[#FACC15] text-[#7C2D12] px-2.5 py-0.5 rounded-[999px] font-black ml-2 leading-none">
                {operation === 'add' ? 'Advanced' : 'Rewound'}
              </span>
            </div>
          </div>

          <button
            id="copy-adjusted-date-btn"
            onClick={handleCopy}
            className="self-start md:self-center px-4 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-[#F97316] hover:border-[#EA580C] transition-all font-bold uppercase tracking-wider text-xs rounded-[999px] flex items-center gap-1.5 shrink-0 cursor-pointer shadow-[0_12px_28px_rgba(249,115,22,0.22)]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" /> Copied Date!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Date & Time
              </>
            )}
          </button>
        </motion.div>
      ) : (
        <div className="py-12 text-center text-[#B45309] text-sm uppercase tracking-widest font-black">
          Please enter a valid starting reference date.
        </div>
      )}
    </div>
  );
}
