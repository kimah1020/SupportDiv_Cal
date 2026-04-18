const { useState, useEffect, useMemo } = React;
const { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, 
  parseISO, isWithinInterval, startOfDay, endOfDay
} = window.dateFns;

// --- DUMMY DATA FOR INITIAL LOAD ---
const initialEvents = [
  {
    id: '1',
    title: '디자인 싱크 미팅',
    date: format(new Date(), 'yyyy-MM-dd'),
    startTime: '10:00',
    endTime: '11:00',
    participants: '김민수, 이지은',
    priority: 'high'
  },
  {
    id: '2',
    title: '프로젝트 회식',
    date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
    startTime: '19:00',
    endTime: '21:00',
    participants: '팀 전체',
    priority: 'medium'
  },
  {
    id: '3',
    title: '주간 보고서 작성',
    date: format(addDays(new Date(), -1), 'yyyy-MM-dd'),
    startTime: '14:00',
    endTime: '15:00',
    participants: '본인',
    priority: 'low'
  }
];

// --- ICONS (SVG) ---
const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);
const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
);
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);
const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
);
const FilterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
);


// --- COMPONENTS ---

// 1. EventModal Component
const EventModal = ({ isOpen, onClose, onSave, onDelete, selectedDate, eventToEdit }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [participants, setParticipants] = useState('');
  const [priority, setPriority] = useState('medium');

  useEffect(() => {
    if (isOpen) {
      if (eventToEdit) {
        setTitle(eventToEdit.title);
        setDate(eventToEdit.date);
        setStartTime(eventToEdit.startTime || '');
        setEndTime(eventToEdit.endTime || '');
        setParticipants(eventToEdit.participants || '');
        setPriority(eventToEdit.priority || 'medium');
      } else {
        setTitle('');
        setDate(selectedDate ? format(selectedDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'));
        setStartTime('');
        setEndTime('');
        setParticipants('');
        setPriority('medium');
      }
    }
  }, [isOpen, eventToEdit, selectedDate]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    
    onSave({
      id: eventToEdit ? eventToEdit.id : Date.now().toString(),
      title,
      date,
      startTime,
      endTime,
      participants,
      priority
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="text-xl font-semibold text-gray-800">
            {eventToEdit ? '일정 수정' : '새 일정'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <XIcon />
          </button>
        </div>

        {/* Form Body */}
        <div className="overflow-y-auto px-6 py-6">
          <form id="event-form" onSubmit={handleSubmit} className="space-y-5">
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">제목 *</label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="일정 제목을 입력하세요" 
                required
                className="w-full border border-gray-300 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">날짜 *</label>
                <input 
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  required
                  className="w-full border border-gray-300 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
              <div className="flex space-x-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">시작</label>
                  <input 
                    type="time" 
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    className="w-full border border-gray-300 px-3 py-2.5 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">종료</label>
                  <input 
                    type="time" 
                    value={endTime}
                    onChange={e => setEndTime(e.target.value)}
                    className="w-full border border-gray-300 px-3 py-2.5 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">참가자 (쉼표로 구분)</label>
              <input 
                type="text" 
                value={participants}
                onChange={e => setParticipants(e.target.value)}
                placeholder="예: 민수, 지은, 팀 전체" 
                className="w-full border border-gray-300 px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">우선순위</label>
              <div className="flex space-x-3">
                <button 
                  type="button"
                  onClick={() => setPriority('high')}
                  className={`flex-1 py-2 text-sm rounded-xl border ${priority === 'high' ? 'bg-red-50 border-red-200 text-red-700 font-medium' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-pastel-high mr-2"></span>높음
                </button>
                <button 
                  type="button"
                  onClick={() => setPriority('medium')}
                  className={`flex-1 py-2 text-sm rounded-xl border ${priority === 'medium' ? 'bg-orange-50 border-orange-200 text-orange-700 font-medium' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-pastel-medium mr-2"></span>보통
                </button>
                <button 
                  type="button"
                  onClick={() => setPriority('low')}
                  className={`flex-1 py-2 text-sm rounded-xl border ${priority === 'low' ? 'bg-teal-50 border-teal-200 text-teal-700 font-medium' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-pastel-low mr-2"></span>낮음
                </button>
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          {eventToEdit ? (
            <button 
              type="button" 
              onClick={() => onDelete(eventToEdit.id)}
              className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center text-sm font-medium"
            >
              <TrashIcon /> <span className="ml-1">삭제</span>
            </button>
          ) : <div></div>}
          
          <div className="flex space-x-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-5 py-2.5 text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 font-medium transition-colors"
            >
              취소
            </button>
            <button 
              form="event-form"
              type="submit" 
              className="px-6 py-2.5 text-white bg-brand-500 hover:bg-brand-600 shadow-md hover:shadow-lg rounded-xl font-medium transition-all"
            >
              저장
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};


// 2. FilterBar Component
const FilterBar = ({ priorityFilter, setPriorityFilter, participantFilter, setParticipantFilter }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      
      <div className="flex items-center space-x-4">
        <div className="flex items-center text-gray-500 text-sm font-medium space-x-1.5">
          <FilterIcon />
          <span>우선순위:</span>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-1">
          {['all', 'high', 'medium', 'low'].map(p => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all ${
                priorityFilter === p ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {p === 'all' ? '전체' : p === 'high' ? '높음' : p === 'medium' ? '보통' : '낮음'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-3 w-full sm:w-auto">
        <label className="text-gray-500 text-sm font-medium whitespace-nowrap">참가자:</label>
        <input 
          type="text"
          value={participantFilter}
          onChange={e => setParticipantFilter(e.target.value)}
          placeholder="이름 검색..."
          className="w-full sm:w-48 bg-gray-50 border border-gray-200 text-sm px-3 py-2 rounded-lg focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-colors"
        />
      </div>

    </div>
  );
};


// 3. Calendar Component
const Calendar = ({ currentDate, events, onDateClick, onEventClick }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const dateFormat = "d";
  const days = [];
  let day = startDate;
  let formattedDate = "";

  // Days of week header
  const renderDaysOfWeek = () => {
    const daysArr = ['일', '월', '화', '수', '목', '금', '토'];
    return (
      <div className="grid grid-cols-7 border-b border-gray-200">
        {daysArr.map((d, i) => (
          <div key={i} className={`py-3 text-center text-xs font-semibold ${i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-500'}`}>
            {d}
          </div>
        ))}
      </div>
    );
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-pastel-high text-red-900 border-red-200';
      case 'medium': return 'bg-pastel-medium text-amber-900 border-orange-200';
      case 'low': return 'bg-pastel-low text-teal-900 border-teal-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = format(day, dateFormat);
      const cloneDay = day;
      const isCurrentMonth = isSameMonth(day, monthStart);
      const isToday = isSameDay(day, new Date());
      
      const dayEvents = events.filter(e => e.date === format(cloneDay, 'yyyy-MM-dd'));

      days.push(
        <div
          key={day.toString()}
          onClick={() => onDateClick(cloneDay)}
          className={`min-h-[100px] sm:min-h-[120px] bg-white border-r border-b border-gray-100 p-1 sm:p-2 cursor-pointer transition-colors hover:bg-brand-50 hover:bg-opacity-50
            ${!isCurrentMonth ? 'text-gray-300 bg-gray-50' : 'text-gray-700'}
          `}
        >
          <div className="flex justify-between items-start">
            <span className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
              isToday ? 'bg-brand-500 text-white shadow-sm' : 
              (i === 0 && isCurrentMonth) ? 'text-red-400' : 
              (i === 6 && isCurrentMonth) ? 'text-blue-400' : ''
            }`}>
              {formattedDate}
            </span>
          </div>

          <div className="mt-1 space-y-1 overflow-y-auto max-h-[80px] sm:max-h-[100px] no-scrollbar">
            {dayEvents.map(event => (
              <div 
                key={event.id}
                onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                className={`text-[10px] sm:text-xs truncate px-1.5 py-1 rounded border ${getPriorityColor(event.priority)}`}
                title={`${event.title} (${event.startTime || ''}~${event.endTime || ''})`}
              >
                {event.startTime && <span className="font-semibold mr-1 opacity-70">{event.startTime}</span>}
                {event.title}
              </div>
            ))}
          </div>
        </div>
      );
      day = addDays(day, 1);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full flex-grow">
      {renderDaysOfWeek()}
      <div className="grid grid-cols-7 flex-grow auto-rows-fr bg-gray-100 gap-[1px]">
        {days}
      </div>
    </div>
  );
};


// 4. Main App Component
const App = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  
  // Filtering
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [participantFilter, setParticipantFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventToEdit, setEventToEdit] = useState(null);

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('timetreeEvents');
    if (saved) {
      try {
        setEvents(JSON.parse(saved));
      } catch (e) {
        console.error("Local storage Parse Error");
      }
    } else {
      setEvents(initialEvents);
      localStorage.setItem('timetreeEvents', JSON.stringify(initialEvents));
    }
  }, []);

  // Save to LocalStorage whenever events change
  useEffect(() => {
    if (events.length > 0) {
      localStorage.setItem('timetreeEvents', JSON.stringify(events));
    }
  }, [events]);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToday = () => setCurrentDate(new Date());

  const handleDateClick = (day) => {
    setSelectedDate(day);
    setEventToEdit(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (event) => {
    setEventToEdit(event);
    setSelectedDate(parseISO(event.date));
    setIsModalOpen(true);
  };

  const handleSaveEvent = (eventData) => {
    let updatedEvents;
    if (eventToEdit) {
      updatedEvents = events.map(e => e.id === eventData.id ? eventData : e);
    } else {
      updatedEvents = [...events, eventData];
    }
    setEvents(updatedEvents);
    setIsModalOpen(false);
  };

  const handleDeleteEvent = (id) => {
    const updatedEvents = events.filter(e => e.id !== id);
    setEvents(updatedEvents);
    if(updatedEvents.length === 0) localStorage.setItem('timetreeEvents', '[]');
    setIsModalOpen(false);
  };

  // Setup Filtering logic
  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      // Priority
      if (priorityFilter !== 'all' && event.priority !== priorityFilter) {
        return false;
      }
      // Participant
      if (participantFilter.trim() !== '') {
        const searchRaw = participantFilter.toLowerCase().trim();
        const eventParts = (event.participants || '').toLowerCase();
        if (!eventParts.includes(searchRaw)) {
          return false;
        }
      }
      return true;
    });
  }, [events, priorityFilter, participantFilter]);


  return (
    <div className="h-full flex flex-col bg-gray-50 text-gray-800">
      
      {/* Header Area */}
      <header className="glass-effect px-6 py-4 flex items-center justify-between z-10 shadow-sm sticky top-0">
        <div className="flex items-center space-x-2">
          <div className="bg-brand-500 text-white rounded-xl p-2 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">TimeTree<span className="font-light text-brand-600">Clone</span></h1>
        </div>
        
        <div className="flex items-center space-x-1 sm:space-x-4">
          <button onClick={goToday} className="px-3 sm:px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors mr-2">
            오늘
          </button>
          <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-lg p-1">
            <button onClick={prevMonth} className="p-1 sm:p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-600"><ChevronLeftIcon /></button>
            <span className="text-base sm:text-lg font-bold w-24 sm:w-32 text-center text-gray-800">{format(currentDate, "yyyy년 M월")}</span>
            <button onClick={nextMonth} className="p-1 sm:p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-600"><ChevronRightIcon /></button>
          </div>
          <button 
            onClick={() => { setEventToEdit(null); setSelectedDate(new Date()); setIsModalOpen(true); }}
            className="ml-2 sm:ml-4 bg-gray-800 text-white p-2 sm:px-4 sm:py-2 rounded-xl text-sm font-medium hover:bg-gray-900 transition-colors shadow-sm flex items-center shadow-gray-200"
          >
            <span className="sm:hidden"><PlusIcon /></span>
            <span className="hidden sm:inline-block">일정 추가</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden p-4 sm:p-6 flex flex-col w-full max-w-[1400px] mx-auto min-h-0">
        <FilterBar 
          priorityFilter={priorityFilter} 
          setPriorityFilter={setPriorityFilter}
          participantFilter={participantFilter}
          setParticipantFilter={setParticipantFilter}
        />
        
        <Calendar 
          currentDate={currentDate} 
          events={filteredEvents}
          onDateClick={handleDateClick}
          onEventClick={handleEventClick}
        />
      </main>

      <EventModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        selectedDate={selectedDate}
        eventToEdit={eventToEdit}
      />
      
    </div>
  );
};

// Render
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
