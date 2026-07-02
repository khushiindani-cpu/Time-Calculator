import React, { useState, useEffect } from 'react';
import { CalendarRange, Timer, FileSpreadsheet, RefreshCw } from 'lucide-react';
import { CalculatorTab } from './types';
import DurationCalculator from './components/DurationCalculator';
import TimeAdjuster from './components/TimeAdjuster';
import TimesheetCalculator from './components/TimesheetCalculator';
import TimeConverter from './components/TimeConverter';

export default function App() {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('duration');
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  // Update dynamic clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatClockTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false, // 24-hour style fits the bold theme best
    });
  };

  const formatClockDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getTimezoneString = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
    } catch {
      return 'Local';
    }
  };

  return (
    <div id="app-container" className="min-h-screen bg-transparent text-[#2A1405] font-sans antialiased flex flex-col justify-between selection:bg-[#F97316]/25 selection:text-[#2A1405] p-4 sm:p-8 md:p-10">
      {/* Top Navigation / Branding Panel */}
      <header className="flex flex-col md:flex-row justify-between items-baseline mb-10 max-w-5xl w-full mx-auto">
        <div>
          <h1 id="app-title" className="text-6xl sm:text-8xl md:text-[100px] font-black tracking-tight leading-none m-0 text-[#1F1307] font-display uppercase select-none">
            TEMPO<span className="text-[#F97316]">.</span>
          </h1>
          <p className="text-xs uppercase tracking-[0.25em] font-bold text-[#9A5A10] mt-3">
            Precision Time Calculation Engine
          </p>
        </div>

        {/* Living Clock Display */}
        <div className="text-left md:text-right mt-4 md:mt-0 px-5 py-4 rounded-[8px] border border-[#F3C982] bg-[#FFF4DC]/70 shadow-[0_18px_45px_rgba(217,119,6,0.12)] backdrop-blur-sm">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-[#A16207]">
            {getTimezoneString()} Standard
          </p>
          <p id="live-time" className="text-3xl sm:text-4xl font-black font-mono text-[#C2410C] tracking-tight mt-1">
            {formatClockTime(currentTime)}
          </p>
          <p id="live-date" className="text-xs text-[#B45309] uppercase tracking-wider font-semibold mt-1">
            {formatClockDate(currentTime)}
          </p>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto flex flex-col justify-start">
        {/* Module Switcher / Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { id: 'duration', label: 'Calculate Duration', desc: 'Find difference between dates', icon: CalendarRange },
            { id: 'adjust', label: 'Add / Subtract', desc: 'Shift time forwards/backwards', icon: Timer },
            { id: 'timesheet', label: 'Work Timesheet', desc: 'Track and sum shift hours', icon: FileSpreadsheet },
            { id: 'converter', label: 'Unit Converter', desc: 'Fast unit metric conversion', icon: RefreshCw },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => setActiveTab(tab.id as CalculatorTab)}
                className={`flex flex-col justify-between items-start p-4 border transition-all duration-150 text-left rounded-[8px] h-24 relative cursor-pointer shadow-[0_12px_30px_rgba(120,53,15,0.08)] ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#FB923C] to-[#FACC15] border-[#F59E0B] text-[#2A1405]'
                    : 'bg-[#FFF8ED]/80 border-[#F3D4A4] text-[#9A5A10] hover:text-[#2A1405] hover:border-[#F59E0B] hover:bg-[#FFF2D8]'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-[9px] uppercase tracking-widest font-black ${isSelected ? 'text-[#7C2D12]' : 'text-[#B45309]'}`}>
                    {tab.id}
                  </span>
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#7C2D12]' : 'text-[#C2410C]'}`} />
                </div>
                <div>
                  <div className="text-sm font-black uppercase tracking-tight leading-tight">{tab.label}</div>
                  <div className={`text-[10px] tracking-wide mt-0.5 font-medium hidden sm:block ${isSelected ? 'text-[#7C2D12]/80' : 'text-[#B45309]'}`}>
                    {tab.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Primary Container Card */}
        <div className="bg-[#FFF7E8]/88 border border-[#F0C98B] p-6 sm:p-8 rounded-[10px] flex-1 shadow-[0_28px_70px_rgba(180,83,9,0.14)] backdrop-blur-sm">
          {activeTab === 'duration' && <DurationCalculator />}
          {activeTab === 'adjust' && <TimeAdjuster />}
          {activeTab === 'timesheet' && <TimesheetCalculator />}
          {activeTab === 'converter' && <TimeConverter />}
        </div>
      </main>

      {/* Aesthetic Bottom Credit Banner */}
      <footer className="mt-12 flex flex-col sm:flex-row justify-between items-center text-[10px] uppercase tracking-[0.4em] text-[#9A5A10] border-t border-[#EDC98D] pt-6 max-w-5xl w-full mx-auto">
        <span>©2026 TEMPO COMPUTATION SYSTEMS</span>
        <div className="flex gap-6 mt-2 sm:mt-0">
          <span className="text-[#C2410C]">STATUS: ACTIVE SYNC</span>
          <span>SYSTEM CALIBRATED</span>
        </div>
      </footer>
    </div>
  );
}
