import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck2, CalendarDays, CalendarPlus, Check, ChevronRight, Clock3,
  LayoutDashboard, Plus, RotateCcw, Scissors, Search, Users, X,
} from 'lucide-react';
import {
  SALON, TIME_SLOTS, addDays, bookingRef, formatDate, formatTime, isoDate,
  loadStore, pkr, saveStore, seedStore, todayIso, uid,
  type Appointment, type Service, type Staff, type Status, type Store,
} from './lib/data';

type View = 'dashboard' | 'book' | 'appointments' | 'services';

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'book', label: 'Book appointment', icon: CalendarPlus },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'services', label: 'Services & staff', icon: Scissors },
];

const STATUS_STYLES: Record<Status, string> = {
  Confirmed: 'bg-accent-soft text-accent',
  Completed: 'bg-emerald-50 text-emerald-800',
  Cancelled: 'bg-stone-100 text-stone-500',
};

function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

function initials(name: string): string {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
}

export default function App() {
  const [store, setStore] = useState<Store>(() => loadStore());
  const [view, setView] = useState<View>('dashboard');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => { saveStore(store); }, [store]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const serviceName = (id: string) => store.services.find((s) => s.id === id)?.name ?? 'Service';
  const staffName = (id: string) => store.staff.find((s) => s.id === id)?.name ?? 'Staff';

  function resetData() {
    setStore(seedStore());
    setToast('Sample data restored.');
  }

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar / top bar */}
      <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-4 py-4 lg:px-5 lg:py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white">
            <Clock3 size={19} strokeWidth={2.2} />
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-semibold tracking-tight">GlowSlot</span>
            <span className="block text-xs text-muted">{SALON.name}</span>
          </span>
          <button
            type="button"
            onClick={() => setView('book')}
            className="ml-auto rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-hover lg:hidden"
          >
            Book now
          </button>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active ? 'bg-accent-soft text-accent' : 'text-ink-soft hover:bg-paper'
                }`}
              >
                <Icon size={17} strokeWidth={2} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="mt-auto hidden px-5 py-5 lg:block">
          <p className="text-xs leading-relaxed text-muted">
            {SALON.name} · {SALON.area}
            <br />Open daily, {SALON.hours}
          </p>
          <button
            type="button"
            onClick={resetData}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <RotateCcw size={13} /> Reset sample data
          </button>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {view === 'dashboard' && (
          <Dashboard store={store} serviceName={serviceName} staffName={staffName} go={setView} />
        )}
        {view === 'book' && (
          <Booking
            store={store}
            onBooked={(apt) => {
              setStore((s) => ({ ...s, appointments: [...s.appointments, apt] }));
              setToast(`Booking confirmed — reference ${apt.ref}.`);
            }}
            go={setView}
          />
        )}
        {view === 'appointments' && (
          <Appointments
            store={store}
            serviceName={serviceName}
            staffName={staffName}
            onStatus={(id, status) => {
              setStore((s) => ({
                ...s,
                appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
              }));
              setToast(status === 'Completed' ? 'Appointment marked completed.' : 'Appointment cancelled.');
            }}
          />
        )}
        {view === 'services' && (
          <ServicesStaff
            store={store}
            onAddService={(svc) => {
              setStore((s) => ({ ...s, services: [...s.services, svc] }));
              setToast(`Service "${svc.name}" added.`);
            }}
            onToggleService={(id) => {
              setStore((s) => ({
                ...s,
                services: s.services.map((x) => (x.id === id ? { ...x, active: !x.active } : x)),
              }));
            }}
          />
        )}
        <footer className="mt-12 border-t border-line pt-4 text-xs text-faint lg:hidden">
          <button type="button" onClick={resetData} className="inline-flex items-center gap-1.5 font-medium text-muted">
            <RotateCcw size={13} /> Reset sample data
          </button>
        </footer>
      </main>

      {toast && (
        <div
          role="status"
          className="animate-toast-in fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <Check size={16} /> {toast}
        </div>
      )}
    </div>
  );
}

/* ---------------- Dashboard ---------------- */

function Dashboard({
  store, serviceName, staffName, go,
}: {
  store: Store;
  serviceName: (id: string) => string;
  staffName: (id: string) => string;
  go: (v: View) => void;
}) {
  const today = todayIso();
  const live = store.appointments.filter((a) => a.status !== 'Cancelled');
  const todays = live.filter((a) => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
  const upcoming = live
    .filter((a) => a.date > today && a.status === 'Confirmed')
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 5);

  const week = useMemo(() => {
    const days: { iso: string; label: string; revenue: number; count: number }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = addDays(new Date(), -i);
      const iso = isoDate(d);
      const rows = live.filter((a) => a.date === iso);
      days.push({
        iso,
        label: d.toLocaleDateString('en-GB', { weekday: 'short' }),
        revenue: rows.reduce((sum, a) => sum + a.price, 0),
        count: rows.length,
      });
    }
    return days;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.appointments]);

  const weekRevenue = week.reduce((s, d) => s + d.revenue, 0);
  const maxRevenue = Math.max(...week.map((d) => d.revenue), 1);

  const stats = [
    { label: "Today's appointments", value: String(todays.length), sub: `${todays.filter((a) => a.status === 'Completed').length} completed so far` },
    { label: 'Revenue, last 7 days', value: pkr(weekRevenue), sub: 'Confirmed and completed bookings' },
    { label: 'Total bookings', value: String(live.length), sub: 'Excluding cancellations' },
    { label: 'Upcoming', value: String(live.filter((a) => a.date > today && a.status === 'Confirmed').length), sub: 'Confirmed future appointments' },
  ];

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {SALON.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => go('book')}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
        >
          <CalendarPlus size={16} /> New booking
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs font-medium tracking-wide text-muted uppercase">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{s.value}</p>
            <p className="mt-1 text-xs text-faint">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-line bg-surface p-5 lg:col-span-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold">Revenue — last 7 days</h2>
            <span className="text-sm font-medium text-accent">{pkr(weekRevenue)}</span>
          </div>
          <div className="mt-6 flex h-40 items-end gap-2 sm:gap-3" role="img" aria-label={`Bar chart of daily revenue for the last 7 days, totalling ${pkr(weekRevenue)}`}>
            {week.map((d) => (
              <div key={d.iso} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] font-medium text-muted">{d.revenue ? `${Math.round(d.revenue / 100) / 10}k` : '0'}</span>
                <div
                  className={`w-full max-w-12 rounded-t-md ${d.iso === today ? 'bg-accent' : 'bg-line-strong'}`}
                  style={{ height: `${Math.max(4, (d.revenue / maxRevenue) * 104)}px` }}
                  title={`${d.label}: ${pkr(d.revenue)} from ${d.count} bookings`}
                />
                <span className={`text-[11px] ${d.iso === today ? 'font-semibold text-ink' : 'text-muted'}`}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold">Coming up</h2>
          {upcoming.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No upcoming appointments.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {upcoming.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{a.customer}</p>
                    <p className="truncate text-xs text-muted">{serviceName(a.serviceId)} · {staffName(a.staffId)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium">{formatTime(a.time)}</p>
                    <p className="text-xs text-muted">{formatDate(a.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-sm font-semibold">Today's schedule</h2>
          <button type="button" onClick={() => go('appointments')} className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover">
            All appointments <ChevronRight size={15} />
          </button>
        </div>
        {todays.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-muted">Nothing booked for today yet.</p>
        ) : (
          <ul className="divide-y divide-line border-t border-line">
            {todays.map((a) => (
              <li key={a.id} className="flex items-center gap-4 px-5 py-3">
                <span className="w-20 shrink-0 text-sm font-medium tabular-nums">{formatTime(a.time)}</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                  {initials(a.customer)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{a.customer}</span>
                  <span className="block truncate text-xs text-muted">{serviceName(a.serviceId)} with {staffName(a.staffId)}</span>
                </span>
                <span className="hidden text-sm text-muted sm:block">{pkr(a.price)}</span>
                <StatusPill status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* ---------------- Booking flow ---------------- */

function Booking({
  store, onBooked, go,
}: {
  store: Store;
  onBooked: (a: Appointment) => void;
  go: (v: View) => void;
}) {
  const activeServices = store.services.filter((s) => s.active);
  const [serviceId, setServiceId] = useState<string>(activeServices[0]?.id ?? '');
  const [staffId, setStaffId] = useState<string>(store.staff[0]?.id ?? '');
  const [date, setDate] = useState<string>(todayIso());
  const [time, setTime] = useState<string>('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; time?: string }>({});
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);

  const service = store.services.find((s) => s.id === serviceId);
  const staff = store.staff.find((s) => s.id === staffId);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(new Date(), i)), []);

  const taken = useMemo(
    () =>
      new Set(
        store.appointments
          .filter((a) => a.staffId === staffId && a.date === date && a.status !== 'Cancelled')
          .map((a) => a.time),
      ),
    [store.appointments, staffId, date],
  );

  const now = new Date();
  const isPastSlot = (slot: string) => {
    if (date !== todayIso()) return false;
    const [h, m] = slot.split(':').map(Number);
    return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!time) next.time = 'Please choose a time slot.';
    if (name.trim().length < 2) next.name = 'Please enter the customer name.';
    if (!/^[+\d][\d\s-]{9,}$/.test(phone.trim())) next.phone = 'Enter a valid phone number, e.g. 0300 1234567.';
    setErrors(next);
    if (Object.keys(next).length > 0 || !service || !staff) return;
    const apt: Appointment = {
      id: uid('apt'),
      ref: bookingRef(),
      customer: name.trim(),
      phone: phone.trim(),
      serviceId,
      staffId,
      date,
      time,
      status: 'Confirmed',
      price: service.price,
    };
    onBooked(apt);
    setConfirmed(apt);
  }

  if (confirmed && service && staff) {
    return (
      <section className="mx-auto max-w-xl">
        <div className="rounded-xl border border-line bg-surface p-6 text-center sm:p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CalendarCheck2 size={24} />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Booking confirmed</h1>
          <p className="mt-1 text-sm text-muted">
            Reference <span className="font-semibold text-ink">{confirmed.ref}</span> — a confirmation would normally be sent by SMS or WhatsApp.
          </p>
          <dl className="mt-6 space-y-2.5 rounded-lg bg-paper p-4 text-left text-sm">
            <div className="flex justify-between"><dt className="text-muted">Customer</dt><dd className="font-medium">{confirmed.customer}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Service</dt><dd className="font-medium">{service.name}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Staff</dt><dd className="font-medium">{staff.name}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">When</dt><dd className="font-medium">{formatDate(confirmed.date)} · {formatTime(confirmed.time)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Price</dt><dd className="font-medium">{pkr(confirmed.price)}</dd></div>
          </dl>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => { setConfirmed(null); setTime(''); setName(''); setPhone(''); }}
              className="rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium hover:bg-paper"
            >
              Book another
            </button>
            <button
              type="button"
              onClick={() => go('appointments')}
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover"
            >
              View appointments
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Book an appointment</h1>
      <p className="mt-1 text-sm text-muted">
        {SALON.name}, {SALON.area} · Open daily, {SALON.hours}. Pay at the salon — no advance payment.
      </p>

      <form onSubmit={submit} noValidate className="mt-6 grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Step 1: service */}
          <fieldset className="rounded-xl border border-line bg-surface p-5">
            <legend className="bg-surface px-1.5 text-sm font-semibold">1 · Choose a service</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {activeServices.map((s) => {
                const selected = s.id === serviceId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceId(s.id)}
                    aria-pressed={selected}
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      selected ? 'border-accent bg-accent-soft/60' : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold">{s.name}</span>
                      <span className="text-sm font-semibold whitespace-nowrap">{pkr(s.price)}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{s.description}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted">
                      <Clock3 size={12} /> {s.duration} min · {s.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Step 2: staff */}
          <fieldset className="rounded-xl border border-line bg-surface p-5">
            <legend className="bg-surface px-1.5 text-sm font-semibold">2 · Choose staff</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {store.staff.map((m) => {
                const selected = m.id === staffId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setStaffId(m.id); setTime(''); }}
                    aria-pressed={selected}
                    className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                      selected ? 'border-accent bg-accent-soft/60' : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-sm font-semibold text-accent">
                      {initials(m.name)}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{m.name}</span>
                      <span className="block truncate text-xs text-muted">{m.role} · {m.specialties.join(', ')}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Step 3: date & time */}
          <fieldset className="rounded-xl border border-line bg-surface p-5">
            <legend className="bg-surface px-1.5 text-sm font-semibold">3 · Pick a date and time</legend>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Date">
              {days.map((d) => {
                const iso = isoDate(d);
                const selected = iso === date;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => { setDate(iso); setTime(''); }}
                    aria-pressed={selected}
                    className={`shrink-0 rounded-lg border px-3.5 py-2 text-center transition-colors ${
                      selected ? 'border-accent bg-accent text-white' : 'border-line hover:border-line-strong'
                    }`}
                  >
                    <span className="block text-[11px] font-medium uppercase">
                      {iso === todayIso() ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' })}
                    </span>
                    <span className="block text-sm font-semibold">{d.getDate()} {d.toLocaleDateString('en-GB', { month: 'short' })}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="Time slot">
              {TIME_SLOTS.map((slot) => {
                const disabled = taken.has(slot) || isPastSlot(slot);
                const selected = slot === time;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={disabled}
                    onClick={() => { setTime(slot); setErrors((e) => ({ ...e, time: undefined })); }}
                    aria-pressed={selected}
                    className={`rounded-lg border px-2 py-2.5 text-sm font-medium tabular-nums transition-colors ${
                      selected
                        ? 'border-accent bg-accent text-white'
                        : disabled
                          ? 'cursor-not-allowed border-line bg-paper text-faint line-through'
                          : 'border-line hover:border-accent hover:text-accent'
                    }`}
                  >
                    {formatTime(slot)}
                  </button>
                );
              })}
            </div>
            {errors.time && <p className="mt-2 text-sm text-red-700" role="alert">{errors.time}</p>}
            <p className="mt-3 text-xs text-faint">Crossed-out slots are already booked with {staff?.name ?? 'this staff member'} or have passed.</p>
          </fieldset>
        </div>

        {/* Step 4: details + summary */}
        <div className="rounded-xl border border-line bg-surface p-5 lg:sticky lg:top-6">
          <h2 className="text-sm font-semibold">4 · Your details</h2>
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="bk-name" className="text-sm font-medium">Full name</label>
              <input
                id="bk-name"
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })); }}
                placeholder="e.g. Ahmed Khan"
                autoComplete="name"
                className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-faint focus:border-accent"
              />
              {errors.name && <p className="mt-1.5 text-sm text-red-700" role="alert">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="bk-phone" className="text-sm font-medium">Phone / WhatsApp</label>
              <input
                id="bk-phone"
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setErrors((x) => ({ ...x, phone: undefined })); }}
                placeholder="0300 1234567"
                autoComplete="tel"
                inputMode="tel"
                className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-faint focus:border-accent"
              />
              {errors.phone && <p className="mt-1.5 text-sm text-red-700" role="alert">{errors.phone}</p>}
            </div>
          </div>

          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Service</dt><dd className="font-medium">{service?.name ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Staff</dt><dd className="font-medium">{staff?.name ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">When</dt><dd className="font-medium">{formatDate(date)}{time ? ` · ${formatTime(time)}` : ''}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Duration</dt><dd className="font-medium">{service ? `${service.duration} min` : '—'}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-medium">Total</dt><dd className="font-semibold">{service ? pkr(service.price) : '—'}</dd></div>
          </dl>

          <button
            type="submit"
            className="mt-5 w-full rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-white hover:bg-accent-hover"
          >
            Confirm booking
          </button>
          <p className="mt-2.5 text-center text-xs text-faint">Free cancellation up to 2 hours before your slot.</p>
        </div>
      </form>
    </section>
  );
}

/* ---------------- Appointments ---------------- */

function Appointments({
  store, serviceName, staffName, onStatus,
}: {
  store: Store;
  serviceName: (id: string) => string;
  staffName: (id: string) => string;
  onStatus: (id: string, status: Status) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All' | Status>('All');

  const rows = store.appointments
    .filter((a) => (filter === 'All' ? true : a.status === filter))
    .filter((a) => a.customer.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const counts: Record<'All' | Status, number> = {
    All: store.appointments.length,
    Confirmed: store.appointments.filter((a) => a.status === 'Confirmed').length,
    Completed: store.appointments.filter((a) => a.status === 'Completed').length,
    Cancelled: store.appointments.filter((a) => a.status === 'Cancelled').length,
  };

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Appointments</h1>
      <p className="mt-1 text-sm text-muted">Every booking in one place. Mark visits complete or cancel them as plans change.</p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <label htmlFor="apt-search" className="sr-only">Search by customer name</label>
          <input
            id="apt-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer…"
            className="w-full rounded-lg border border-line-strong bg-surface py-2.5 pr-3 pl-9 text-sm outline-none placeholder:text-faint focus:border-accent"
          />
        </div>
        <div className="flex gap-1" role="group" aria-label="Filter by status">
          {(['All', 'Confirmed', 'Completed', 'Cancelled'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                filter === f ? 'bg-ink text-white' : 'border border-line bg-surface text-ink-soft hover:border-line-strong'
              }`}
            >
              {f} <span className="text-xs opacity-70">{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-190 text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs tracking-wide text-muted uppercase">
              <th scope="col" className="px-4 py-3 font-medium">Customer</th>
              <th scope="col" className="px-4 py-3 font-medium">Service</th>
              <th scope="col" className="px-4 py-3 font-medium">Staff</th>
              <th scope="col" className="px-4 py-3 font-medium">Date &amp; time</th>
              <th scope="col" className="px-4 py-3 font-medium">Price</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((a) => (
              <tr key={a.id} className="hover:bg-paper/60">
                <td className="px-4 py-3">
                  <span className="block font-medium">{a.customer}</span>
                  <span className="block text-xs text-faint">{a.ref} · {a.phone}</span>
                </td>
                <td className="px-4 py-3">{serviceName(a.serviceId)}</td>
                <td className="px-4 py-3">{staffName(a.staffId)}</td>
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(a.date)} · {formatTime(a.time)}</td>
                <td className="px-4 py-3 whitespace-nowrap">{pkr(a.price)}</td>
                <td className="px-4 py-3"><StatusPill status={a.status} /></td>
                <td className="px-4 py-3">
                  {a.status === 'Confirmed' ? (
                    <span className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onStatus(a.id, 'Completed')}
                        className="inline-flex items-center gap-1 rounded-md border border-line-strong px-2.5 py-1.5 text-xs font-medium hover:border-emerald-600 hover:text-emerald-800"
                      >
                        <Check size={13} /> Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => onStatus(a.id, 'Cancelled')}
                        className="inline-flex items-center gap-1 rounded-md border border-line-strong px-2.5 py-1.5 text-xs font-medium hover:border-red-400 hover:text-red-700"
                      >
                        <X size={13} /> Cancel
                      </button>
                    </span>
                  ) : (
                    <span className="block text-right text-xs text-faint">—</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted">
                  No appointments match this search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---------------- Services & staff ---------------- */

function ServicesStaff({
  store, onAddService, onToggleService,
}: {
  store: Store;
  onAddService: (s: Service) => void;
  onToggleService: (id: string) => void;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Hair');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('45');
  const [errors, setErrors] = useState<{ name?: string; price?: string; duration?: string }>({});
  const today = todayIso();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    const priceNum = Number(price);
    const durationNum = Number(duration);
    if (name.trim().length < 3) next.name = 'Enter a service name.';
    if (!price || Number.isNaN(priceNum) || priceNum <= 0) next.price = 'Enter a price in PKR.';
    if (!duration || Number.isNaN(durationNum) || durationNum < 10 || durationNum > 480) next.duration = 'Duration must be 10–480 minutes.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onAddService({
      id: uid('svc'),
      name: name.trim(),
      category,
      description: 'Added from the services manager.',
      price: Math.round(priceNum),
      duration: Math.round(durationNum),
      active: true,
    });
    setName('');
    setPrice('');
    setDuration('45');
  }

  const inputCls = 'mt-1.5 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-faint focus:border-accent';

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Services &amp; staff</h1>
      <p className="mt-1 text-sm text-muted">Control what customers can book, and see who is working today.</p>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface lg:col-span-2">
          <h2 className="px-5 pt-4 text-sm font-semibold">Service menu</h2>
          <ul className="mt-2 divide-y divide-line">
            {store.services.map((s) => (
              <li key={s.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-medium ${s.active ? '' : 'text-faint line-through'}`}>{s.name}</p>
                  <p className="truncate text-xs text-muted">{s.category} · {s.duration} min · {s.description}</p>
                </div>
                <span className="text-sm font-semibold whitespace-nowrap">{pkr(s.price)}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={s.active}
                  aria-label={`${s.name} bookable`}
                  onClick={() => onToggleService(s.id)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${s.active ? 'bg-accent' : 'bg-line-strong'}`}
                >
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${s.active ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </li>
            ))}
          </ul>
          <p className="px-5 py-3 text-xs text-faint">Switched-off services stay in the menu but cannot be booked.</p>
        </div>

        <div className="space-y-4">
          <form onSubmit={submit} noValidate className="rounded-xl border border-line bg-surface p-5">
            <h2 className="text-sm font-semibold">Add a service</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="svc-name" className="text-sm font-medium">Service name</label>
                <input id="svc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Balayage" className={inputCls} />
                {errors.name && <p className="mt-1.5 text-sm text-red-700" role="alert">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="svc-cat" className="text-sm font-medium">Category</label>
                <select id="svc-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                  {['Hair', 'Grooming', 'Skin', 'Nails', 'Wellness'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="svc-price" className="text-sm font-medium">Price (PKR)</label>
                  <input id="svc-price" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="2500" inputMode="numeric" className={inputCls} />
                  {errors.price && <p className="mt-1.5 text-sm text-red-700" role="alert">{errors.price}</p>}
                </div>
                <div>
                  <label htmlFor="svc-duration" className="text-sm font-medium">Minutes</label>
                  <input id="svc-duration" value={duration} onChange={(e) => setDuration(e.target.value)} inputMode="numeric" className={inputCls} />
                  {errors.duration && <p className="mt-1.5 text-sm text-red-700" role="alert">{errors.duration}</p>}
                </div>
              </div>
              <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
                <Plus size={16} /> Add service
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-line bg-surface p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold"><Users size={16} /> Team today</h2>
            <ul className="mt-3 space-y-3">
              {store.staff.map((m: Staff) => {
                const count = store.appointments.filter(
                  (a) => a.staffId === m.id && a.date === today && a.status !== 'Cancelled',
                ).length;
                return (
                  <li key={m.id} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                      {initials(m.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{m.name}</span>
                      <span className="block truncate text-xs text-muted">{m.role} · {m.specialties.join(', ')}</span>
                    </span>
                    <span className="text-sm font-medium whitespace-nowrap">
                      {count} <span className="text-xs font-normal text-muted">today</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
