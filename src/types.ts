/**
 * Types for Time Calculator application
 */

export type CalculatorTab = 'duration' | 'adjust' | 'timesheet' | 'converter';

export interface DurationResult {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
}

export interface TimesheetRow {
  id: string;
  dayLabel: string;
  dateString?: string;
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
  breakMinutes: number;
  isEnabled: boolean;
  notes?: string;
}

export interface UnitValue {
  seconds: number;
  minutes: number;
  hours: number;
  days: number;
  weeks: number;
  months: number; // approximate (30.44 days)
  years: number;  // approximate (365.2425 days)
}
