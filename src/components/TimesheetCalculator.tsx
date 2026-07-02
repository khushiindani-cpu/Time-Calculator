import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, Copy, Check, DollarSign, RefreshCw, Award, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TimesheetRow } from '../types';

export default function TimesheetCalculator() {
  const [rows, setRows] = useState<TimesheetRow[]>(() => [
    { id: '1', dayLabel: 'Monday', startTime: '09:00', endTime: '17:00', breakMinutes: 60, isEnabled: true, notes: '' },
    { id: '2', dayLabel: 'Tuesday', startTime: '09:00', endTime: '17:00', breakMinutes: 60, isEnabled: true, notes: '' },
    { id: '3', dayLabel: 'Wednesday', startTime: '09:00', endTime: '17:00', breakMinutes: 60, isEnabled: true, notes: '' },
    { id: '4', dayLabel: 'Thursday', startTime: '09:00', endTime: '17:00', breakMinutes: 60, isEnabled: true, notes: '' },
    { id: '5', dayLabel: 'Friday', startTime: '09:00', endTime: '17:00', breakMinutes: 60, isEnabled: true, notes: '' },
  ]);

  const [hourlyRate, setHourlyRate] = useState<number | ''>('');
  const [copied, setCopied] = useState<boolean>(false);

  // Totals state
  const [totalMinutes, setTotalMinutes] = useState<number>(0);
  const [overnightCount, setOvernightCount] = useState<number>(0);

  useEffect(() => {
    let minutesSum = 0;
    let overnights = 0;

    rows.forEach((row) => {
      if (!row.isEnabled) return;
      const { dailyMinutes, isOvernight } = calculateDailyMinutes(row.startTime, row.endTime, row.breakMinutes);
      minutesSum += dailyMinutes;
      if (isOvernight) overnights++;
    });

    setTotalMinutes(minutesSum);
    setOvernightCount(overnights);
  }, [rows]);

  const calculateDailyMinutes = (start: string, end: string, breakMins: number) => {
    if (!start || !end) return { dailyMinutes: 0, isOvernight: false };

    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);

    let startTotalMins = startH * 60 + startM;
    let endTotalMins = endH * 60 + endM;
    let isOvernight = false;

    if (endTotalMins < startTotalMins) {
      // Overnight shift
      endTotalMins += 24 * 60;
      isOvernight = true;
    }

    let netMinutes = endTotalMins - startTotalMins - breakMins;
    return { dailyMinutes: Math.max(0, netMinutes), isOvernight };
  };

  const getRowHoursFormatted = (row: TimesheetRow) => {
    const { dailyMinutes } = calculateDailyMinutes(row.startTime, row.endTime, row.breakMinutes);
    const hrs = Math.floor(dailyMinutes / 60);
    const mins = dailyMinutes % 60;
    const decimal = Number((dailyMinutes / 60).toFixed(2));
    return {
      formatted: `${hrs}h ${mins}m`,
      decimal,
      mins: dailyMinutes
    };
  };

  const handleRowChange = (id: string, field: keyof TimesheetRow, value: any) => {
    setRows(rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  };

  const handleApplyPresetAll = () => {
    setRows(rows.map(row => ({
      ...row,
      startTime: '09:00',
      endTime: '17:00',
      breakMinutes: 60,
      isEnabled: true
    })));
  };

  const handleClearAll = () => {
    setRows(rows.map(row => ({
      ...row,
      startTime: '',
      endTime: '',
      breakMinutes: 0,
      isEnabled: false,
      notes: ''
    })));
  };

  const handleAddDay = () => {
    const nextNum = rows.length + 1;
    let customLabel = `Shift ${nextNum}`;
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (nextNum <= 7) {
      customLabel = daysOfWeek[nextNum - 1];
    } else {
      customLabel = `Additional Day ${nextNum - 7}`;
    }

    const newRow: TimesheetRow = {
      id: Date.now().toString(),
      dayLabel: customLabel,
      startTime: '09:00',
      endTime: '17:00',
      breakMinutes: 60,
      isEnabled: true,
      notes: ''
    };
    setRows([...rows, newRow]);
  };

  const handleDeleteRow = (id: string) => {
    setRows(rows.filter(row => row.id !== id));
  };

  const formatTotalHours = (totalMins: number) => {
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `${hrs} hour${hrs !== 1 ? 's' : ''}, ${mins} minute${mins !== 1 ? 's' : ''}`;
  };

  const handleCopySummary = () => {
    let summary = `Timesheet Summary\n==================\n`;
    rows.forEach(row => {
      if (!row.isEnabled) {
        summary += `${row.dayLabel}: Off\n`;
        return;
      }
      const { formatted, decimal } = getRowHoursFormatted(row);
      summary += `${row.dayLabel}: ${row.startTime} - ${row.endTime} (Break: ${row.breakMinutes}m) | Worked: ${formatted} (${decimal} hrs)${row.notes ? ` | Notes: ${row.notes}` : ''}\n`;
    });
    summary += `==================\n`;
    const totalDecimal = Number((totalMinutes / 60).toFixed(2));
    summary += `Total Hours: ${formatTotalHours(totalMinutes)} (${totalDecimal} hrs)\n`;
    if (hourlyRate) {
      const pay = totalDecimal * Number(hourlyRate);
      summary += `Hourly Rate: $${Number(hourlyRate).toFixed(2)}\n`;
      summary += `Estimated Pay: $${pay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\n`;
    }

    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalDecimalHours = Number((totalMinutes / 60).toFixed(2));
  const estimatedPay = hourlyRate ? totalDecimalHours * Number(hourlyRate) : 0;
  const activeDaysCount = rows.filter(r => r.isEnabled).length;
  const averageMinutesPerDay = activeDaysCount > 0 ? Math.round(totalMinutes / activeDaysCount) : 0;

  return (
    <div id="timesheet-calculator" className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#F1CC96] pb-6">
        <div className="flex flex-wrap gap-2">
          <button
            id="apply-9-5-btn"
            onClick={handleApplyPresetAll}
            className="px-3.5 py-2 bg-[#FFF8ED] text-[#C2410C] hover:text-white border-2 border-[#F97316] hover:bg-[#F97316] rounded-[999px] text-xs font-black uppercase tracking-widest transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Set 9-to-5 (8h shift)
          </button>
          <button
            id="clear-timesheet-btn"
            onClick={handleClearAll}
            className="px-3.5 py-2 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#9A5A10] hover:text-[#2A1405] hover:border-[#F59E0B] rounded-[999px] text-xs font-black uppercase tracking-widest transition-all cursor-pointer"
          >
            Clear All
          </button>
          <button
            id="add-day-btn"
            onClick={handleAddDay}
            className="px-3.5 py-2 bg-[#FFF8ED] border-2 border-[#F1CC96] text-[#7C2D12] hover:text-[#2A1405] hover:border-[#F59E0B] rounded-[999px] text-xs font-black uppercase tracking-widest transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#F97316]" /> Add Shift/Day
          </button>
        </div>

        {/* Hourly Rate Calculator */}
        <div className="flex items-center gap-2.5 bg-[#FFF8ED] px-3.5 py-2 border-2 border-[#F1CC96] rounded-[8px] w-full sm:w-auto">
          <DollarSign className="w-4 h-4 text-[#F97316] shrink-0" />
          <span className="text-[10px] font-black text-[#9A5A10] uppercase tracking-wider shrink-0">Hourly Rate:</span>
          <input
            id="hourly-rate-input"
            type="number"
            placeholder="0.00"
            value={hourlyRate}
            onChange={(e) => {
              const val = e.target.value;
              setHourlyRate(val === '' ? '' : Math.max(0, parseFloat(val) || 0));
            }}
            className="w-16 sm:w-20 bg-transparent border-b-2 border-transparent focus:border-[#F97316] text-sm font-bold font-mono text-[#2A1405] focus:outline-none text-right pb-0.5"
          />
        </div>
      </div>

      {/* Timesheet Table */}
      <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
        <div className="min-w-[650px] space-y-3">
          {/* Table Header */}
          <div className="grid grid-cols-[140px_100px_100px_100px_100px_1fr_40px] items-center px-4 py-2.5 text-[9px] font-black text-[#9A5A10] uppercase tracking-widest font-display">
            <div>Day / Label</div>
            <div>Start Time</div>
            <div>End Time</div>
            <div>Break (mins)</div>
            <div>Worked Hours</div>
            <div>Shift Notes</div>
            <div className="text-center">Action</div>
          </div>

          {/* Rows */}
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {rows.map((row) => {
                const rowStats = getRowHoursFormatted(row);
                const isOvernight = row.isEnabled && calculateDailyMinutes(row.startTime, row.endTime, row.breakMinutes).isOvernight;

                return (
                  <motion.div
                    key={row.id}
                    id={`timesheet-row-${row.id}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`grid grid-cols-[140px_100px_100px_100px_100px_1fr_40px] items-center px-4 py-3 bg-[#FFF8ED] border-2 rounded-[8px] transition-all duration-150 ${
                      row.isEnabled
                        ? 'border-[#F1CC96] hover:border-[#F59E0B] hover:bg-[#FFF3DB]'
                        : 'border-[#F1CC96]/50 opacity-40'
                    }`}
                  >
                    {/* Day / Label Toggle */}
                    <div className="flex items-center gap-3">
                      <input
                        id={`row-enabled-checkbox-${row.id}`}
                        type="checkbox"
                        checked={row.isEnabled}
                        onChange={(e) => handleRowChange(row.id, 'isEnabled', e.target.checked)}
                        className="rounded-[4px] border-[#D6A15D] text-[#F97316] focus:ring-0 bg-[#FFF4DC] h-4.5 w-4.5 cursor-pointer accent-[#F97316]"
                      />
                      <input
                        id={`row-label-input-${row.id}`}
                        type="text"
                        value={row.dayLabel}
                        onChange={(e) => handleRowChange(row.id, 'dayLabel', e.target.value)}
                        className={`bg-transparent border-b border-transparent focus:border-[#F97316] text-sm font-bold focus:outline-none w-full ${
                          row.isEnabled ? 'text-[#2A1405]' : 'text-[#C8A57A] line-through font-normal'
                        }`}
                      />
                    </div>

                    {/* Start Time */}
                    <div>
                      <input
                        id={`row-start-time-${row.id}`}
                        type="time"
                        value={row.startTime}
                        disabled={!row.isEnabled}
                        onChange={(e) => handleRowChange(row.id, 'startTime', e.target.value)}
                        className="bg-transparent text-sm font-bold font-mono text-[#2A1405] focus:outline-none border-b border-transparent focus:border-[#F97316] py-0.5 disabled:opacity-40 select-none cursor-pointer"
                      />
                    </div>

                    {/* End Time */}
                    <div className="flex items-center gap-1.5">
                      <input
                        id={`row-end-time-${row.id}`}
                        type="time"
                        value={row.endTime}
                        disabled={!row.isEnabled}
                        onChange={(e) => handleRowChange(row.id, 'endTime', e.target.value)}
                        className="bg-transparent text-sm font-bold font-mono text-[#2A1405] focus:outline-none border-b border-transparent focus:border-[#F97316] py-0.5 disabled:opacity-40 select-none cursor-pointer"
                      />
                      {isOvernight && (
                        <span className="text-[9px] bg-[#FEF3C7] text-[#B45309] px-1.5 py-0.5 rounded-[999px] font-black uppercase tracking-wider" title="Crosses midnight (+1 day)">
                          +1d
                        </span>
                      )}
                    </div>

                    {/* Break Minutes */}
                    <div>
                      <input
                        id={`row-break-input-${row.id}`}
                        type="number"
                        min="0"
                        step="5"
                        placeholder="0"
                        value={row.isEnabled ? row.breakMinutes : ''}
                        disabled={!row.isEnabled}
                        onChange={(e) => {
                          const val = Math.max(0, parseInt(e.target.value) || 0);
                          handleRowChange(row.id, 'breakMinutes', val);
                        }}
                        className="w-16 bg-transparent text-sm font-bold font-mono text-[#2A1405] focus:outline-none border-b border-transparent focus:border-[#F97316] py-0.5 disabled:opacity-40"
                      />
                    </div>

                    {/* Computed Worked Hours */}
                    <div>
                      {row.isEnabled ? (
                        <div>
                          <div className="text-sm font-black font-mono text-[#2A1405]">{rowStats.formatted}</div>
                          <div className="text-[10px] font-black uppercase tracking-wider text-[#B45309]">{rowStats.decimal} hrs</div>
                        </div>
                      ) : (
                        <span className="text-xs text-[#C8A57A] font-semibold uppercase tracking-widest">Off</span>
                      )}
                    </div>

                    {/* Shift Notes */}
                    <div className="pr-2">
                      <input
                        id={`row-notes-input-${row.id}`}
                        type="text"
                        placeholder="Task/Notes..."
                        value={row.notes}
                        disabled={!row.isEnabled}
                        onChange={(e) => handleRowChange(row.id, 'notes', e.target.value)}
                        className="w-full bg-transparent text-xs text-[#7C2D12] focus:outline-none border-b border-transparent focus:border-[#F97316] py-1 placeholder-[#C8A57A] disabled:opacity-40"
                      />
                    </div>

                    {/* Delete Day Action */}
                    <div className="text-center">
                      <button
                        id={`delete-row-${row.id}`}
                        onClick={() => handleDeleteRow(row.id)}
                        className="p-1.5 text-[#B45309] hover:text-red-600 rounded-[8px] hover:bg-red-50 transition-colors cursor-pointer border border-transparent hover:border-[#F1CC96]"
                        title="Delete Day"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {overnightCount > 0 && (
        <div className="flex items-start gap-2.5 p-4 bg-[#FEF3C7] border-2 border-[#F59E0B] text-[#92400E] text-xs rounded-[8px] font-semibold">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
          <span>Note: {overnightCount} shifts cross midnight. Elapsed duration is computed authoritatively using standard modular chronological limits.</span>
        </div>
      )}

      {/* Timesheet Totals Panel */}
      <div className="bg-[#FFF3DB] border-t-4 border-[#F97316] rounded-[10px] p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8 shadow-[0_16px_40px_rgba(217,119,6,0.08)]">
        {/* Total Working Time */}
        <div className="space-y-2 md:border-r md:border-[#F1CC96] md:pr-8">
          <div className="text-[10px] font-black text-[#9A5A10] uppercase tracking-widest font-display flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#F97316]" /> Total Working Time
          </div>
          <div className="text-4xl sm:text-5xl font-black font-mono text-[#2A1405] mt-1.5 leading-none">
            {totalDecimalHours} <span className="text-xs font-black text-[#B45309] uppercase tracking-widest">hrs</span>
          </div>
          <p className="text-xs font-semibold text-[#9A5A10] italic mt-2">
            {formatTotalHours(totalMinutes)}
          </p>
        </div>

        {/* Financial Metrics */}
        <div className="space-y-2 md:border-r md:border-[#F1CC96] md:px-8">
          <div className="text-[10px] font-black text-[#9A5A10] uppercase tracking-widest font-display flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-[#F59E0B]" /> Estimated Income
          </div>
          <div className="text-4xl sm:text-5xl font-black font-mono text-[#C2410C] mt-1.5 leading-none">
            ${estimatedPay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs font-semibold text-[#9A5A10] mt-2">
            {hourlyRate ? `Based on $${Number(hourlyRate).toFixed(2)}/hr rate` : 'Set hourly rate to calculate income'}
          </p>
        </div>

        {/* Workload Analysis */}
        <div className="space-y-2 md:pl-8 flex flex-col justify-between">
          <div>
            <div className="text-[10px] font-black text-[#9A5A10] uppercase tracking-widest font-display flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#F97316]" /> Average Shift Work
            </div>
            <div className="text-2xl font-black font-mono text-[#2A1405] mt-2 leading-none">
              {Math.floor(averageMinutesPerDay / 60)}h {averageMinutesPerDay % 60}m
            </div>
            <p className="text-xs font-semibold text-[#9A5A10] mt-1">
              Over {activeDaysCount} active work shifts
            </p>
          </div>

          <button
            id="copy-timesheet-summary-btn"
            onClick={handleCopySummary}
            className="w-full mt-4 px-4 py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white border-2 border-[#F97316] hover:border-[#EA580C] transition-all font-bold uppercase tracking-wider text-xs rounded-[999px] flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_12px_28px_rgba(249,115,22,0.22)]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" /> Copied Summary!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#FED7AA]" /> Copy Full Breakdown
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
