import React, { useState } from 'react';
import { Typography } from '../../components/base';

interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

interface CalendarSelectorProps {
  availableSlots: TimeSlot[];
  onSelectSlot: (slot: TimeSlot) => void;
  selectedSlotId?: string;
}

const CalendarSelector: React.FC<CalendarSelectorProps> = ({
  availableSlots,
  onSelectSlot,
  selectedSlotId
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  // Group slots by date
  const slotsByDate = availableSlots.reduce((acc, slot) => {
    if (!acc[slot.date]) {
      acc[slot.date] = [];
    }
    acc[slot.date].push(slot);
    return acc;
  }, {} as Record<string, TimeSlot[]>);
  
  // Format date in a readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time in a readable format (e.g., "2:00 PM")
  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
  };
  
  // Get current month and year as string
  const currentMonthYear = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
  
  // Move to previous month
  const handlePreviousMonth = () => {
    const prevMonth = new Date(currentMonth);
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    setCurrentMonth(prevMonth);
  };
  
  // Move to next month
  const handleNextMonth = () => {
    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    setCurrentMonth(nextMonth);
  };
  
  // Filter slots for current month view
  const filterSlotsByMonth = (slots: Record<string, TimeSlot[]>) => {
    const currentYear = currentMonth.getFullYear();
    const currentMonthNum = currentMonth.getMonth();
    
    const filteredDates = Object.keys(slots).filter(dateStr => {
      const date = new Date(dateStr);
      return date.getFullYear() === currentYear && date.getMonth() === currentMonthNum;
    });
    
    // Sort dates chronologically
    filteredDates.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    
    return filteredDates;
  };
  
  const currentMonthDates = filterSlotsByMonth(slotsByDate);
  
  return (
    <div className="bg-white rounded-lg overflow-hidden">
      {/* Calendar header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handlePreviousMonth}
            className="text-gray-600 hover:text-gray-800"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <Typography variant="h4">{currentMonthYear}</Typography>
          <button
            type="button"
            onClick={handleNextMonth}
            className="text-gray-600 hover:text-gray-800"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Available dates */}
      <div className="p-4">
        {currentMonthDates.length === 0 ? (
          <div className="text-center py-8">
            <Typography variant="body1" color="#6B7280">
              No available time slots for this month.
            </Typography>
          </div>
        ) : (
          <div className="space-y-6">
            {currentMonthDates.map(dateStr => (
              <div key={dateStr} className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0">
                <Typography variant="subtitle1" className="mb-2">
                  {formatDate(dateStr)}
                </Typography>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {slotsByDate[dateStr].map(slot => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => onSelectSlot(slot)}
                      disabled={!slot.available}
                      className={`py-2 px-4 rounded-md text-center transition-colors ${
                        selectedSlotId === slot.id
                          ? 'bg-blue-600 text-white'
                          : slot.available
                            ? 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarSelector; 