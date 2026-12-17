export const RESTAURANT_TZ = 'America/Chihuahua';
/** Chihuahua remains UTC-6 year-round. */
export const RESTAURANT_UTC_OFFSET = '-06:00';

export const RESTAURANT_INFO = {
  name: 'Mi Negocio',
  address: 'Calle Principal 123, Colonia Centro, 00000, Ciudad Demo, México',
  pickupStreet: 'Calle Principal 123, Colonia Centro',
  phone: '+52 55 0000 0000',
  email: 'contacto@minegocio.ejemplo',
  // Ubicación genérica de ejemplo
  pickupLat: 28.657575,
  pickupLng: -106.108617,
  city: 'Ciudad Demo',
  state: 'Estado Demo',
  zipCode: '00000',
  country: 'MX',
  hours: [
    { day: 'Lunes', hours: '9:00am - 9:00pm' },
    { day: 'Martes', hours: '9:00am - 9:00pm' },
    { day: 'Miércoles', hours: '9:00am - 9:00pm' },
    { day: 'Jueves', hours: '9:00am - 9:00pm' },
    { day: 'Viernes', hours: '9:00am - 9:00pm' },
    { day: 'Sábado', hours: '9:00am - 9:00pm' },
    { day: 'Domingo', hours: '9:00am - 9:00pm' },
  ],
};

interface DaySchedule {
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  crossesMidnight: boolean;
}

const SCHEDULE: Record<number, DaySchedule> = {
  1: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
  2: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
  3: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
  4: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
  5: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
  6: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
  0: { openHour: 9, openMinute: 0, closeHour: 21, closeMinute: 0, crossesMidnight: false },
};

export type RestaurantWallClock = {
  day: number;
  hour: number;
  minute: number;
  year: number;
  month: number;
  dayOfMonth: number;
};

/** Instant whose UTC fields are the Chihuahua wall clock. The offset does not change. */
export function chihuahuaWallInstant(date: Date = new Date()): Date {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(RESTAURANT_UTC_OFFSET);
  const sign = match?.[1] === '+' ? 1 : -1;
  const minutes = match ? Number(match[2]) * 60 + Number(match[3]) : 6 * 60;
  return new Date(date.getTime() + sign * minutes * 60 * 1000);
}

export function getRestaurantWallClock(date: Date = new Date()): RestaurantWallClock {
  const wall = chihuahuaWallInstant(date);
  return {
    day: wall.getUTCDay(),
    hour: wall.getUTCHours(),
    minute: wall.getUTCMinutes(),
    year: wall.getUTCFullYear(),
    month: wall.getUTCMonth() + 1,
    dayOfMonth: wall.getUTCDate(),
  };
}

export function chihuahuaDate(
  year: number,
  month: number,
  dayOfMonth: number,
  hour: number,
  minute: number
): Date {
  const pad = (value: number) => String(value).padStart(2, '0');
  return new Date(
    `${year}-${pad(month)}-${pad(dayOfMonth)}T${pad(hour)}:${pad(minute)}:00${RESTAURANT_UTC_OFFSET}`
  );
}

export function getOpenStatus(date: Date = new Date()): { isOpen: boolean; label: string } {
  const wall = getRestaurantWallClock(date);
  const schedule = SCHEDULE[wall.day];
  if (!schedule) return { isOpen: false, label: 'Cerrado' };

  const currentMinutes = wall.hour * 60 + wall.minute;
  const openMinutes = schedule.openHour * 60 + schedule.openMinute;
  const closeMinutes = schedule.closeHour * 60 + schedule.closeMinute;

  let isOpen: boolean;
  if (schedule.crossesMidnight) {
    isOpen = currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
  } else {
    isOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
  }

  return { isOpen, label: isOpen ? 'Abierto' : 'Cerrado' };
}

export function getNextOpenLabel(date: Date = new Date()): string {
  if (getOpenStatus(date).isOpen) return getTodayHours(date);

  const cursor = new Date(date.getTime());
  for (let step = 0; step < 7 * 24 * 4; step += 1) {
    cursor.setMinutes(cursor.getMinutes() + 15);
    if (getOpenStatus(cursor).isOpen) {
      return getTodayHours(cursor);
    }
  }
  return getTodayHours(date);
}

export function getTodayHours(date: Date = new Date()): string {
  const wall = getRestaurantWallClock(date);
  const names = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const schedule = SCHEDULE[wall.day];
  if (!schedule) return 'Cerrado';

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'pm' : 'am';
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${hour12}:${m.toString().padStart(2, '0')}${period}`;
  };

  const open = formatTime(schedule.openHour, schedule.openMinute);
  const close = formatTime(schedule.closeHour, schedule.closeMinute);
  return `${names[wall.day]}: ${open} - ${close}`;
}
