import { haversineMeters } from '@/lib/iangel-geo';
import { getRestaurantWallClock, type RestaurantWallClock } from '@/lib/restaurant';

export const BRANCH_IDS = ['centro', 'norte', 'sur'] as const;
export type BranchId = (typeof BRANCH_IDS)[number];

export type Branch = {
  id: BranchId;
  username: 'CENTRO' | 'NORTE' | 'SUR';
  /** Centro sigue en la estación que ya existe. */
  stationId: 'main' | 'norte' | 'sur';
  passwordEnv: 'KITCHEN_PASSWORD_CENTRO' | 'KITCHEN_PASSWORD_NORTE' | 'KITCHEN_PASSWORD_SUR';
  name: string;
  shortName: string;
  address: string;
  street: string;
  zipCode: string;
  phone: string;
  lat: number;
  lng: number;
  openHour: number;
  openMinute: number;
  closeHour: number;
  closeMinute: number;
  hoursLabel: string;
  /** Norte y Sur entregan mientras la sucursal está abierta. Centro usa el turno IANGEL. */
  deliveryFollowsStoreHours: boolean;
};

export const BRANCHES: Branch[] = [
  {
    id: 'centro',
    username: 'CENTRO',
    stationId: 'main',
    passwordEnv: 'KITCHEN_PASSWORD_CENTRO',
    name: 'Mi Negocio Sucursal Centro',
    shortName: 'Sucursal Centro',
    address: 'Calle Principal 123, Colonia Centro, 00000, Ciudad Demo.',
    street: 'Calle Principal 123, Colonia Centro',
    zipCode: '00000',
    phone: '+52 55 0000 0001',
    lat: 28.657575,
    lng: -106.108617,
    openHour: 9,
    openMinute: 0,
    closeHour: 21,
    closeMinute: 0,
    hoursLabel: '9:00am - 9:00pm',
    deliveryFollowsStoreHours: false,
  },
  {
    id: 'norte',
    username: 'NORTE',
    stationId: 'norte',
    passwordEnv: 'KITCHEN_PASSWORD_NORTE',
    name: 'Mi Negocio Sucursal Norte',
    shortName: 'Sucursal Norte',
    address: 'Av. Norte 456, Colonia Demo, 00000, Ciudad Demo.',
    street: 'Av. Norte 456, Colonia Demo',
    zipCode: '00000',
    phone: '+52 55 0000 0002',
    lat: 28.746748,
    lng: -106.129587,
    openHour: 9,
    openMinute: 0,
    closeHour: 21,
    closeMinute: 0,
    hoursLabel: '9:00am - 9:00pm',
    deliveryFollowsStoreHours: true,
  },
  {
    id: 'sur',
    username: 'SUR',
    stationId: 'sur',
    passwordEnv: 'KITCHEN_PASSWORD_SUR',
    name: 'Mi Negocio Sucursal Sur',
    shortName: 'Sucursal Sur',
    address: 'Blvd. Sur 789, Colonia Demo, 00000, Ciudad Demo.',
    street: 'Blvd. Sur 789, Colonia Demo',
    zipCode: '00000',
    phone: '+52 55 0000 0003',
    lat: 28.619227,
    lng: -106.023901,
    openHour: 9,
    openMinute: 0,
    closeHour: 21,
    closeMinute: 0,
    hoursLabel: '9:00am - 9:00pm',
    deliveryFollowsStoreHours: true,
  },
];

const BY_ID = new Map(BRANCHES.map((branch) => [branch.id, branch]));

export function isBranchId(value: unknown): value is BranchId {
  return value === 'centro' || value === 'norte' || value === 'sur';
}

export function branchById(value: unknown): Branch {
  if (isBranchId(value)) return BY_ID.get(value) || BRANCHES[0];
  return BRANCHES[0];
}

export function branchByUsername(value: unknown): Branch | null {
  const username = String(value || '').trim().toUpperCase();
  return BRANCHES.find((branch) => branch.username === username) || null;
}

export function orderBranchId(value: unknown): BranchId {
  return isBranchId(value) ? value : 'centro';
}

export function metersFromBranch(branchId: unknown, lat: number, lng: number): number {
  const branch = branchById(branchId);
  return haversineMeters(branch.lat, branch.lng, lat, lng);
}

export function nearestBranch(lat: number, lng: number): Branch {
  return BRANCHES.slice().sort(
    (left, right) =>
      haversineMeters(left.lat, left.lng, lat, lng) - haversineMeters(right.lat, right.lng, lat, lng)
  )[0];
}

function openOnClock(branch: Branch, wall: RestaurantWallClock): boolean {
  const current = wall.hour * 60 + wall.minute;
  const open = branch.openHour * 60 + branch.openMinute;
  const close = branch.closeHour * 60 + branch.closeMinute;
  return current >= open && current <= close;
}

export function isBranchOpen(branchId: unknown, date: Date = new Date()): boolean {
  return openOnClock(branchById(branchId), getRestaurantWallClock(date));
}

export function anyBranchOpen(date: Date = new Date()): boolean {
  const wall = getRestaurantWallClock(date);
  return BRANCHES.some((branch) => openOnClock(branch, wall));
}

export function branchTodayHours(branchId: unknown, date: Date = new Date()): string {
  const branch = branchById(branchId);
  const wall = getRestaurantWallClock(date);
  const names = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  return `${names[wall.day]}: ${branch.hoursLabel}`;
}

export function branchNextOpenLabel(branchId: unknown, date: Date = new Date()): string {
  if (isBranchOpen(branchId, date)) return branchTodayHours(branchId, date);
  const cursor = new Date(date.getTime());
  for (let step = 0; step < 7 * 24 * 4; step += 1) {
    cursor.setMinutes(cursor.getMinutes() + 15);
    if (isBranchOpen(branchId, cursor)) return branchTodayHours(branchId, cursor);
  }
  return branchTodayHours(branchId, date);
}

export function branchMailLine(branchId: unknown): string {
  const branch = branchById(branchId);
  return `${branch.name}<br/>${branch.street}, Chihuahua`;
}
