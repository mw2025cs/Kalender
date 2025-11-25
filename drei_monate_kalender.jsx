import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { de } from 'date-fns/locale';

export default function DreiMonatsKalenderPage() {
  const [baseMonth, setBaseMonth] = useState(new Date());
  const [events, setEvents] = useState([]);

  const [formData, setFormData] = useState({ name: "", geburtsdatum: "", diagnose: "", zuweiser: "", station: "", start: "", dauer: 7 });

  useEffect(() => {
    const saved = localStorage.getItem("kalenderEvents");
    if (saved) setEvents(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("kalenderEvents", JSON.stringify(events));
  }, [events]);

  const handleDelete = (index) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.start) return;

    const startDate = new Date(formData.start);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + Number(formData.dauer) - 1);

    const randomHue = Math.floor(Math.random() * 360);

    setEvents([...events, { ...formData, startDate: startDate.toISOString(), endDate: endDate.toISOString(), colorHue: randomHue }]);

    setFormData({ name: "", geburtsdatum: "", diagnose: "", zuweiser: "", station: "", start: "", dauer: 7 });
  };

  const holidays = [
    { month: 0, day: 1 },
    { month: 4, day: 1 },
    { month: 9, day: 3 },
    { month: 11, day: 25 },
    { month: 11, day: 26 },
  ];

  const isHoliday = (date) => holidays.some((h) => h.month === date.getMonth() && h.day === date.getDate());
  const isWeekend = (date) => date.getDay() === 0 || date.getDay() === 6;

  const renderMonth = (monthOffset) => {
    const monthDate = addMonths(baseMonth, monthOffset);
    const start = startOfMonth(monthDate);
    const end = endOfMonth(monthDate);
    const days = eachDayOfInterval({ start, end });

    return (
      <Card className="p-4 m-2 w-full">
        <h2 className="text-xl font-bold mb-2 text-center">{format(monthDate, "MMMM yyyy", { locale: de })}</h2>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {['Mo','Di','Mi','Do','Fr','Sa','So'].map(d => (<div key={d} className="font-semibold">{d}</div>))}

          {days.map(day => {
            const dayEvents = events.filter(ev => {
              const s = new Date(ev.startDate);
              const e = new Date(ev.endDate);
              const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
              const startDay = new Date(s.getFullYear(), s.getMonth(), s.getDate());
              const endDay = new Date(e.getFullYear(), e.getMonth(), e.getDate());
              return dayStart >= startDay && dayStart <= endDay;
            });

            const overflowClass = dayEvents.length > 6 ? 'bg-red-300' : '';

            return (
              <div key={day.toISOString()} className={`border p-1 h-28 relative ${isWeekend(day)?'bg-gray-100':''} ${isHoliday(day)?'bg-red-100':''} ${overflowClass}`}>
                <div className="text-xs">{format(day,"d")}</div>
                {dayEvents.map((ev, idx) => (
                  <div
                    key={`${ev.name}-${idx}-${new Date(ev.startDate).toISOString()}`}
                    className="absolute left-0 right-0 text-[10px] truncate px-1 rounded"
                    style={{backgroundColor:`hsl(${ev.colorHue},70%,70%)`,bottom:`${idx*18}px`,height:'16px',lineHeight:'16px'}}
                    title={`${ev.name} — ${ev.station} (${format(new Date(ev.startDate),'dd.MM.yyyy')} - ${format(new Date(ev.endDate),'dd.MM.yyyy')})`}
                  >{ev.name}</div>
                ))}
              </div>
            )
          })}
        </div>
      </Card>
    );
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <Button onClick={()=>setBaseMonth(addMonths(baseMonth,-1))}>←</Button>
        <h1 className="text-2xl font-bold">Übersicht Parkinsonkomplexbehandlung</h1>
        <Button onClick={()=>setBaseMonth(addMonths(baseMonth,1))}>→</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{renderMonth(0)}{renderMonth(1)}{renderMonth(2)}</div>

      <Card className="p-4">
        <h2 className="text-xl font-bold mb-4">Eintrag hinzufügen</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <Input placeholder="Name" value={formData.name} onChange={e => setFormData({...formData,name:e.target.value})} />
          <Input type="date" placeholder="Geburtsdatum" value={formData.geburtsdatum} onChange={e => setFormData({...formData,geburtsdatum:e.target.value})} />
          <Input placeholder="Diagnose" value={formData.diagnose} onChange={e => setFormData({...formData,diagnose:e.target.value})} />
          <Input placeholder="Zuweiser" value={formData.zuweiser} onChange={e => setFormData({...formData,zuweiser:e.target.value})} />
          <Input placeholder="Station" value={formData.station} onChange={e => setFormData({...formData,station:e.target.value})} />
          <Input type="date" value={formData.start} onChange={e => setFormData({...formData,start:e.target.value})} />
          <Select onValueChange={v => setFormData({...formData,dauer:v})} defaultValue="7">
            <SelectTrigger><SelectValue placeholder="Dauer" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 Tage</SelectItem>
              <SelectItem value="14">14 Tage</SelectItem>
              <SelectItem value="21">21 Tage</SelectItem>
            </SelectContent>
          </Select>
          <Button type="submit" className="md:col-span-4">Eintragen</Button>
        </form>
      </Card>

      <Card className="p-4 mt-4">
        <h2 className="text-xl font-bold mb-4">Bestehende Einträge</h2>
        <div className="space-y-2">
          {events.map((ev,index)=>(
            <div key={index} className="flex justify-between items-center border p-2 rounded">
              <div>
                <div className="font-semibold">{ev.name}</div>
                <div className="text-sm">{ev.station}</div>
                <div className="text-xs">Geburtsdatum: {ev.geburtsdatum || '-'}</div>
                <div className="text-xs">Diagnose: {ev.diagnose || '-'}</div>
                <div className="text-xs">Zuweiser: {ev.zuweiser || '-'}</div>
                <div className="text-xs text-gray-600">{format(new Date(ev.startDate),"dd.MM.yyyy")} - {format(new Date(ev.endDate),"dd.MM.yyyy")}</div>
              </div>
              <Button variant="destructive" onClick={()=>handleDelete(index)}>Löschen</Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
