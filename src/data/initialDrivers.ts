import type { Driver } from '../types';
import { generateId } from '../utils/id';

export function initDrivers(): Driver[] {
  const driverNames = [
    '张建国',
    '李志强',
    '王建军',
    '刘德明',
    '陈永安',
    '赵富贵',
    '周海涛',
    '吴文斌'
  ];

  const experienceYears = [8, 12, 5, 15, 3, 10, 7, 2];

  return driverNames.map((name, index) => ({
    id: generateId('driver'),
    name,
    experienceYears: experienceYears[index],
    fatigueLevel: 0,
    todayWorkMinutes: 0,
    status: 'resting',
    currentVehicleId: null
  }));
}
