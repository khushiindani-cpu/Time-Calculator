import React, { useState, useEffect } from 'react';
import { Calendar, Clock, ArrowLeftRight, Copy, Check, RotateCcw, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { DurationResult } from '../types';

export default function DurationCalculator() {
  // Default to today and one week from now
  const [startDateStr, setStartDateStr] = useState<string>(() => {
    const d = new Date();
    d.setHours(9, 0, 0, 0);
    return d.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
  });

  const [endDateStr, setEndDateStr] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setHours(17, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const [includeEndDate, setIncludeEndDate] = useState<boolean>(false);
  const [excludeWeekends, setExcludeWeekends] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [result, setResult] = useState<DurationResult | null>(null);
  const [isReverse, setIsReverse] = useState<boolean>(false);

  useEffect(() => {
    calculateDuration();
  }, [startDateStr, endDateStr, includeEndDate, excludeWeekends]);

  const calculateDuration = () => {
    let start = new Date(startDateStr);
    let end = new Date(endDateStr);

    if (isNaN(start.getTime()) || !start || isNaN(end.getTime()) || !end) {
      setResult(null);
      return;
    }

    let isNegative = false;
    if (end < start) {
      isNegative = true;
      const temp = start;
      start = end;
      end = temp;
    }
    setIsReverse(isNegative);

    // Apply include end date (adds 24 hours to the end range)
    let adjustedEnd = new Date(end.getTime());
    if (includeEndDate) {
      adjustedEnd.setDate(adjustedEnd.getDate() + 1);
    }

    // Standard raw millisecond difference
    const diffMs = adjustedEnd.getTime() - start.getTime();

    // 1. Precise Breakdown (Years, Months, Days, Hours, Minutes, Seconds)
    // To calculate precise years, months, days, we step forward
    let tempStart = new Date(start.getTime());
    let years = 0;
    let months = 0;
    let days = 0;

    // Advance years
    while (true) {
      const nextYear = new Date(tempStart.getTime());
      nextYear.setFullYear(nextYear.getFullYear() + 1);
      if (nextYear <= adjustedEnd) {
        years++;
        tempStart = nextYear;
      } else {
        break;
      }
    }

    // Advance months
    while (true) {
      const nextMonth = new Date(tempStart.getTime());
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      if (nextMonth <= adjustedEnd) {
        months++;
        tempStart = nextMonth;
      } else {
        break;
      }
    }

    // Advance days
    while (true) {
      const nextDay = new Date(tempStart.getTime());
      nextDay.setDate(nextDay.getDate() + 1);
      if (nextDay <= adjustedEnd) {
        days++;
        tempStart = nextDay;
      } else {
        break;
      }
    }

    // Remainder is hours, minutes, seconds
    const remainingMs = adjustedEnd.getTime() - tempStart.getTime();
    const hours = Math.floor(remainingMs / (1000 * 60 * 60));
    const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);

    // 2. Business Days Calculation (if excludeWeekends is true)
    let totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (excludeWeekends) {
      let count = 0;
      const current = new Date(start.getTime());
      while (current < adjustedEnd) {
        const dayOfWeek = current.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
          count++;
        }
        current.setDate(current.getDate() + 1);
      }
      totalDays = count;
    }

    const totalWeeks = Number((totalDays / 7).toFixed(1));
    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const totalSeconds = Math.floor(diffMs / 1000);

    setResult({
      years,
      months,
      days: excludeWeekends ? totalDays : days,
      hours,
      minutes,
      seconds,
      totalDays,
      totalWeeks,
      totalHours,
      totalMinutes,
      totalSeconds,
    });
  };

  const handleSwap = () => {
    const temp = startDateStr;
    setStartDateStr(endDateStr);
    setEndDateStr(temp);
  };

  const handleSetCurrent = (target: 'start' | 'end') => {
    const now = new Date();
    // Round to nearest minute
    now.setSeconds(0, 0);
    // Format to local date-time string
    const offset = now.getTimezoneOffset();
    const localNow = new Date(now.getTime() - offset * 60 * 1000);
    const formatted = localNow.toISOString().slice(0, 16);

    if (target === 'start') {
      setStartDateStr(formatted);
    } else {
      setEndDateStr(formatted);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const setPreset = (preset: 'today' | 'tomorrow' | '1week' | '1month' | '3months' | '1year') => {
    const start = new Date(startDateStr);
    if (isNaN(start.getTime())) return;

    const newEnd = new Date(start.getTime());
    switch (preset) {
      case 'today':
        newEnd.setHours(23, 59, 59, 999);
        break;
      case 'tomorrow':
        newEnd.setDate(newEnd.getDate() + 1);
        break;
      case '1week':
        newEnd.setDate(newEnd.getDate() + 7);
        break;
      case '1month':
        newEnd.setMonth(newEnd.getMonth() + 1);
        break;
      case '3months':
        newEnd.setMonth(newEnd.getMonth() + 3);
        break;
      case '1year':
        newEnd.setFullYear(newEnd.getFullYear() + 1);
        break;
    }
    setEndDateStr(newEnd.toISOString().slice(0, 16));
  };

  return (
    <div id="duration-calculator" className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
        {/* Start Date */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-black uppercase tracking-widest text-[#9A5A10] flex items-center gap-1.5 font-display">
              <Calendar className="w-3.5 h-3.5 text-[#F97316]" /> Start Date & Time
            </label>
            <button
              id="set-start-current-btn"
              onClick={() => handleSetCurrent('start')}
              className="text-[10px] uppercase font-black tracking-widest text-[#C2410C] hover:text-[#7C2D12] transition-colors cursor-pointer"
            >
              Use Current
            </button>
          </div>
          <div className="relative">
            <input
              id="start-date-input"
              type="datetime-local"
              value={startDateStr}
              onChange={(e) => setStartDateStr(e.target.value)}
              className="w-full px-4 py-3 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#2A1405] font-mono text-sm focus:outline-none focus:border-[#F97316] transition-colors rounded-[8px]"
            />
          </div>
        </div>

        {/* End Date */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-black uppercase tracking-widest text-[#9A5A10] flex items-center gap-1.5 font-display">
              <Calendar className="w-3.5 h-3.5 text-[#F97316]" /> End Date & Time
            </label>
            <button
              id="set-end-current-btn"
              onClick={() => handleSetCurrent('end')}
              className="text-[10px] uppercase font-black tracking-widest text-[#C2410C] hover:text-[#7C2D12] transition-colors cursor-pointer"
            >
              Use Current
            </button>
          </div>
          <div className="relative flex gap-2">
            <input
              id="end-date-input"
              type="datetime-local"
              value={endDateStr}
              onChange={(e) => setEndDateStr(e.target.value)}
              className="flex-1 px-4 py-3 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#2A1405] font-mono text-sm focus:outline-none focus:border-[#F97316] transition-colors rounded-[8px]"
            />
            <button
              id="swap-dates-btn"
              onClick={handleSwap}
              title="Swap dates"
              className="p-3 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#9A5A10] hover:text-[#2A1405] hover:border-[#F59E0B] transition-colors cursor-pointer rounded-[8px]"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Preset Helpers */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-[10px] uppercase font-black tracking-widest text-[#9A5A10] mr-1">Quick Presets:</span>
        {[
          { label: 'End of Today', value: 'today' },
          { label: '+1 Day', value: 'tomorrow' },
          { label: '+1 Week', value: '1week' },
          { label: '+1 Month', value: '1month' },
          { label: '+3 Months', value: '3months' },
          { label: '+1 Year', value: '1year' },
        ].map((preset) => (
          <button
            key={preset.value}
            id={`preset-${preset.value}-btn`}
            onClick={() => setPreset(preset.value as any)}
            className="px-3 py-1.5 text-xxs font-black uppercase tracking-widest border-2 border-[#F1CC96] bg-[#FFF8ED] text-[#9A5A10] hover:text-[#2A1405] hover:border-[#F59E0B] transition-all cursor-pointer rounded-[999px]"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Calculation Options */}
      <div className="p-4 bg-[#FFF8ED] border-2 border-[#F1CC96] rounded-[10px] flex flex-wrap gap-x-6 gap-y-3">
        <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs uppercase tracking-wider font-black text-[#7C2D12] select-none">
          <input
            id="include-end-date-checkbox"
            type="checkbox"
            checked={includeEndDate}
            onChange={(e) => setIncludeEndDate(e.target.checked)}
            className="rounded-[4px] border-[#D6A15D] text-[#F97316] focus:ring-0 bg-[#FFF4DC] h-5 w-5 cursor-pointer accent-[#F97316]"
          />
          Include extra day (inclusive)
        </label>
        <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs uppercase tracking-wider font-black text-[#7C2D12] select-none">
          <input
            id="exclude-weekends-checkbox"
            type="checkbox"
            checked={excludeWeekends}
            onChange={(e) => setExcludeWeekends(e.target.checked)}
            className="rounded-[4px] border-[#D6A15D] text-[#F97316] focus:ring-0 bg-[#FFF4DC] h-5 w-5 cursor-pointer accent-[#F97316]"
          />
          Exclude weekends (business days only)
        </label>
      </div>

      {/* Results Panel */}
      {result ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-8"
        >
          {isReverse && (
            <div className="flex items-start gap-2.5 p-4 bg-[#FEF3C7] border-2 border-[#F59E0B] text-[#92400E] text-xs rounded-[8px] font-medium">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
              <span>Note: Start date is after End date. Calculations were completed in reverse.</span>
            </div>
          )}

          {/* Primary Breakdown */}
          <div className="bg-[#FFF3DB] border-t-4 border-[#F97316] rounded-[10px] p-6 md:p-8 shadow-[0_16px_40px_rgba(217,119,6,0.08)]">
            <h3 className="text-xs font-black text-[#7C2D12] uppercase tracking-[0.2em] mb-6 font-display">
              Precise Duration Breakdown
            </h3>

            {excludeWeekends ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-6">
                <div className="bg-[#FFF8ED] p-4 border border-[#F1CC96] rounded-[8px]">
                  <div className="text-4xl sm:text-6xl font-black font-display text-[#7C2D12] tracking-tighter leading-none">{result.days}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#B45309] mt-2">Business Days</div>
                </div>
                <div className="bg-[#FFF8ED] p-4 border border-[#F1CC96] rounded-[8px]">
                  <div className="text-4xl sm:text-6xl font-black font-display text-[#F97316] tracking-tighter leading-none">{result.hours}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#B45309] mt-2">Hours</div>
                </div>
                <div className="bg-[#FFF8ED] p-4 border border-[#F1CC96] rounded-[8px]">
                  <div className="text-4xl sm:text-6xl font-black font-display text-[#F97316] tracking-tighter leading-none">{result.minutes}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#B45309] mt-2">Minutes</div>
                </div>
                <div className="bg-[#FFF8ED] p-4 border border-[#F1CC96] rounded-[8px]">
                  <div className="text-4xl sm:text-6xl font-black font-display text-[#F97316] tracking-tighter leading-none">{result.seconds}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-[#B45309] mt-2">Seconds</div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 mb-6">
                {[
                  { label: 'Years', val: result.years, isKey: result.years > 0 },
                  { label: 'Months', val: result.months, isKey: result.months > 0 },
                  { label: 'Days', val: result.days, isKey: result.days > 0 },
                  { label: 'Hours', val: result.hours, isKey: result.hours > 0 },
                  { label: 'Minutes', val: result.minutes, isKey: result.minutes > 0 },
                  { label: 'Seconds', val: result.seconds, isKey: result.seconds > 0 },
                ].map((item) => (
                  <div key={item.label} className="bg-[#FFF8ED] p-4 border border-[#F1CC96] rounded-[8px] text-center">
                    <div className={`text-3xl sm:text-4xl font-black font-display tracking-tighter leading-none ${item.isKey ? 'text-[#7C2D12]' : 'text-[#D6A15D]'}`}>{item.val}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-[#B45309] mt-2">{item.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Sentence formatting */}
            <div className="text-sm font-semibold text-[#7C2D12] border-t border-[#F1CC96] pt-6 mt-4 flex items-center justify-between gap-4">
              <span className="italic leading-relaxed text-[#9A5A10]">
                {!excludeWeekends ? (
                  <>
                    Total of:{' '}
                    {[
                      result.years > 0 ? `${result.years} year${result.years > 1 ? 's' : ''}` : '',
                      result.months > 0 ? `${result.months} month${result.months > 1 ? 's' : ''}` : '',
                      result.days > 0 ? `${result.days} day${result.days > 1 ? 's' : ''}` : '',
                      result.hours > 0 ? `${result.hours} hour${result.hours > 1 ? 's' : ''}` : '',
                      result.minutes > 0 ? `${result.minutes} minute${result.minutes > 1 ? 's' : ''}` : '',
                      result.seconds > 0 ? `${result.seconds} second${result.seconds > 1 ? 's' : ''}` : '',
                    ]
                      .filter(Boolean)
                      .join(', ')
                      .replace(/,([^,]*)$/, ' and$1') || '0 seconds'}
                  </>
                ) : (
                  <>Total of {result.days} business days, {result.hours} hours, {result.minutes} minutes, {result.seconds} seconds</>
                )}
              </span>
              <button
                id="copy-breakdown-btn"
                onClick={() => {
                  const sentence = !excludeWeekends
                    ? `${result.years} years, ${result.months} months, ${result.days} days, ${result.hours} hours, ${result.minutes} minutes`
                    : `${result.days} business days, ${result.hours} hours, ${result.minutes} minutes`;
                  handleCopy(sentence, 'breakdown');
                }}
                className="p-2 text-[#9A5A10] hover:text-[#2A1405] hover:bg-[#FFF8ED] rounded-[8px] transition-colors cursor-pointer shrink-0 border border-[#F1CC96]"
                title="Copy breakdown sentence"
              >
                {copiedKey === 'breakdown' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Alternative Representations */}
          <div>
            <h4 className="text-xs font-black text-[#9A5A10] uppercase tracking-[0.2em] mb-4 font-display">
              Alternative Conversions (Cumulative Totals)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              {[
                { label: excludeWeekends ? 'Business Days' : 'Total Days', value: `${result.totalDays.toLocaleString()} d`, raw: result.totalDays.toString() },
                { label: 'Total Weeks', value: `${result.totalWeeks.toLocaleString()} wk`, raw: result.totalWeeks.toString() },
                { label: 'Total Hours', value: `${result.totalHours.toLocaleString()} hr`, raw: result.totalHours.toString() },
                { label: 'Total Minutes', value: `${result.totalMinutes.toLocaleString()} min`, raw: result.totalMinutes.toString() },
                { label: 'Total Seconds', value: `${result.totalSeconds.toLocaleString()} sec`, raw: result.totalSeconds.toString() },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#FFF8ED] border border-[#F1CC96] hover:border-[#F59E0B] rounded-[8px] p-4 flex flex-row sm:flex-col justify-between items-center sm:items-start transition-all duration-150 group relative"
                >
                  <div>
                    <div className="text-[9px] font-black text-[#B45309] uppercase tracking-wider">{item.label}</div>
                    <div className="text-base font-black font-mono text-[#2A1405] mt-1.5">{item.value}</div>
                  </div>
                  <button
                    id={`copy-total-${idx}-btn`}
                    onClick={() => handleCopy(item.raw, `total-${idx}`)}
                    className="p-1.5 text-[#B45309] hover:text-[#2A1405] rounded-[8px] hover:bg-[#FFF3DB] group-hover:opacity-100 sm:absolute sm:top-2 sm:right-2 sm:opacity-0 transition-opacity cursor-pointer border border-transparent hover:border-[#F1CC96]"
                    title="Copy absolute value"
                  >
                    {copiedKey === `total-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="py-12 text-center text-[#B45309] text-sm uppercase tracking-widest font-black">
          Please enter valid starting and ending chronological markers.
        </div>
      )}
    </div>
  );
}
