export type Status = 'Confirmed' | 'Completed' | 'Cancelled';

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number; // PKR
  duration: number; // minutes
  active: boolean;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  specialties: string[];
}

export interface Appointment {
  id: string;
  ref: string;
  customer: string;
  phone: string;
  serviceId: string;
  staffId: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm 24h
  status: Status;
  price: number;
}

export interface Store {
  services: Service[];
  staff: Staff[];
  appointments: Appointment[];
}

export const SALON = {
  name: 'Velvet Chair Salon',
  area: 'University Road',
  hours: '10:00 AM – 9:00 PM',
};

export const TIME_SLOTS = [
  '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00',
];

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(base: Date, n: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

export function todayIso(): string {
  return isoDate(new Date());
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function pkr(n: number): string {
  return `Rs ${n.toLocaleString('en-PK')}`;
}

let counter = 0;
export function uid(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

export function bookingRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 5; i += 1) s += chars[Math.floor(Math.random() * chars.length)];
  return `GS-${s}`;
}

const SERVICES: Service[] = [
  { id: 'svc-haircut', name: 'Signature Haircut', category: 'Hair', description: 'Consultation, precision cut, wash and finish.', price: 1500, duration: 45, active: true },
  { id: 'svc-beard', name: 'Beard Trim & Shape', category: 'Grooming', description: 'Hot-towel trim, razor detailing and beard oil.', price: 800, duration: 30, active: true },
  { id: 'svc-facial', name: 'Deep-Clean Facial', category: 'Skin', description: 'Cleansing, exfoliation, mask and moisturiser.', price: 3500, duration: 60, active: true },
  { id: 'svc-color', name: 'Hair Colour', category: 'Hair', description: 'Global colour with ammonia-free products.', price: 6000, duration: 90, active: true },
  { id: 'svc-manicure', name: 'Manicure', category: 'Nails', description: 'Soak, cuticle care, shaping and polish.', price: 1800, duration: 45, active: true },
  { id: 'svc-pedicure', name: 'Pedicure', category: 'Nails', description: 'Foot soak, scrub, massage and nail care.', price: 2200, duration: 50, active: true },
  { id: 'svc-keratin', name: 'Keratin Treatment', category: 'Hair', description: 'Smoothing treatment for frizz control.', price: 12000, duration: 120, active: true },
  { id: 'svc-massage', name: 'Head & Shoulder Massage', category: 'Wellness', description: 'Relaxing massage with warm oils.', price: 2000, duration: 40, active: false },
];

const STAFF: Staff[] = [
  { id: 'stf-ali', name: 'Ali Raza', role: 'Senior Barber', specialties: ['Haircut', 'Beard styling', 'Fades'] },
  { id: 'stf-sana', name: 'Sana Tariq', role: 'Hair Stylist', specialties: ['Hair colour', 'Keratin', 'Styling'] },
  { id: 'stf-bilal', name: 'Bilal Ahmed', role: 'Barber', specialties: ['Haircut', 'Beard trim'] },
  { id: 'stf-mariam', name: 'Mariam Noor', role: 'Skin & Nail Specialist', specialties: ['Facials', 'Manicure', 'Pedicure'] },
];

type SeedRow = [offset: number, time: string, customer: string, phone: string, serviceId: string, staffId: string, status: Status];

const SEED_ROWS: SeedRow[] = [
  // past days — completed work feeds the weekly chart
  [-6, '11:00', 'Usman Tariq', '0300 1234567', 'svc-haircut', 'stf-ali', 'Completed'],
  [-6, '16:00', 'Hira Shahid', '0321 7654321', 'svc-facial', 'stf-mariam', 'Completed'],
  [-5, '12:00', 'Fahad Iqbal', '0333 9988776', 'svc-beard', 'stf-bilal', 'Completed'],
  [-5, '17:00', 'Ayesha Khan', '0345 1122334', 'svc-color', 'stf-sana', 'Completed'],
  [-5, '18:00', 'Omar Farooq', '0301 5566778', 'svc-haircut', 'stf-ali', 'Completed'],
  [-4, '11:00', 'Zainab Ali', '0322 3344556', 'svc-manicure', 'stf-mariam', 'Completed'],
  [-4, '15:00', 'Hamza Sheikh', '0302 7788990', 'svc-haircut', 'stf-bilal', 'Completed'],
  [-3, '12:00', 'Fatima Noor', '0331 2233445', 'svc-keratin', 'stf-sana', 'Completed'],
  [-3, '17:00', 'Ahmed Raza', '0344 6677889', 'svc-beard', 'stf-ali', 'Completed'],
  [-2, '11:00', 'Iqra Aslam', '0305 9900112', 'svc-pedicure', 'stf-mariam', 'Completed'],
  [-2, '14:00', 'Danish Mehmood', '0323 4455667', 'svc-haircut', 'stf-ali', 'Completed'],
  [-2, '18:00', 'Noor Fatima', '0336 7788001', 'svc-facial', 'stf-mariam', 'Completed'],
  [-1, '12:00', 'Saad Khalid', '0308 1122003', 'svc-haircut', 'stf-bilal', 'Completed'],
  [-1, '16:00', 'Mahnoor Asif', '0341 3344005', 'svc-color', 'stf-sana', 'Completed'],
  [-1, '19:00', 'Talha Javed', '0324 5566007', 'svc-beard', 'stf-ali', 'Cancelled'],
  // today
  [0, '10:00', 'Arslan Haider', '0300 8877665', 'svc-haircut', 'stf-ali', 'Completed'],
  [0, '11:00', 'Kiran Bibi', '0321 9988001', 'svc-manicure', 'stf-mariam', 'Completed'],
  [0, '12:00', 'Waqas Ahmad', '0333 7766554', 'svc-beard', 'stf-bilal', 'Confirmed'],
  [0, '14:00', 'Shazia Parveen', '0345 6655443', 'svc-facial', 'stf-mariam', 'Confirmed'],
  [0, '16:00', 'Imran Nazir', '0301 5544332', 'svc-haircut', 'stf-ali', 'Confirmed'],
  [0, '17:00', 'Rabia Sultan', '0322 4433221', 'svc-color', 'stf-sana', 'Confirmed'],
  [0, '19:00', 'Junaid Akram', '0331 3322110', 'svc-haircut', 'stf-bilal', 'Confirmed'],
  // upcoming
  [1, '11:00', 'Hassan Raza', '0302 2211009', 'svc-haircut', 'stf-ali', 'Confirmed'],
  [1, '13:00', 'Amna Tariq', '0344 1100998', 'svc-pedicure', 'stf-mariam', 'Confirmed'],
  [1, '17:00', 'Shahid Mehmood', '0305 0099887', 'svc-beard', 'stf-bilal', 'Confirmed'],
  [2, '12:00', 'Laiba Noor', '0336 9988770', 'svc-keratin', 'stf-sana', 'Confirmed'],
  [2, '16:00', 'Adnan Sami', '0323 8877661', 'svc-haircut', 'stf-ali', 'Confirmed'],
  [3, '11:00', 'Saba Qureshi', '0308 7766552', 'svc-facial', 'stf-mariam', 'Confirmed'],
  [3, '18:00', 'Kamran Aslam', '0341 6655440', 'svc-haircut', 'stf-bilal', 'Confirmed'],
  [4, '15:00', 'Nimra Shah', '0324 5544339', 'svc-color', 'stf-sana', 'Confirmed'],
];

export function seedStore(): Store {
  const now = new Date();
  const priceOf = (id: string) => SERVICES.find((s) => s.id === id)?.price ?? 0;
  const appointments: Appointment[] = SEED_ROWS.map((row, i) => {
    const [offset, time, customer, phone, serviceId, staffId, status] = row;
    return {
      id: `apt-seed-${i + 1}`,
      ref: `GS-${String(1042 + i)}`,
      customer,
      phone,
      serviceId,
      staffId,
      date: isoDate(addDays(now, offset)),
      time,
      status,
      price: priceOf(serviceId),
    };
  });
  return {
    services: SERVICES.map((s) => ({ ...s })),
    staff: STAFF.map((s) => ({ ...s, specialties: [...s.specialties] })),
    appointments,
  };
}

const KEY = 'glowslot-v1';

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      if (parsed && Array.isArray(parsed.services) && Array.isArray(parsed.appointments)) return parsed;
    }
  } catch {
    // fall through to seed
  }
  return seedStore();
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // storage unavailable; app still works in-memory
  }
}
