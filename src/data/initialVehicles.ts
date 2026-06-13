import type { Vehicle } from '../types';
import { generateId } from '../utils/id';

export function initVehicles(): Vehicle[] {
  const vehicleConfigs = [
    { plateNumber: '渝A·K1234', model: 'small' as const, capacity: 20 },
    { plateNumber: '渝A·K5678', model: 'small' as const, capacity: 20 },
    { plateNumber: '渝A·K9012', model: 'small' as const, capacity: 20 },
    { plateNumber: '渝A·M3456', model: 'medium' as const, capacity: 40 },
    { plateNumber: '渝A·M7890', model: 'medium' as const, capacity: 40 },
    { plateNumber: '渝A·M1235', model: 'medium' as const, capacity: 40 },
    { plateNumber: '渝A·M6789', model: 'medium' as const, capacity: 40 },
    { plateNumber: '渝A·L2345', model: 'large' as const, capacity: 60 },
    { plateNumber: '渝A·L6780', model: 'large' as const, capacity: 60 },
    { plateNumber: '渝A·L1122', model: 'large' as const, capacity: 60 },
  ];

  return vehicleConfigs.map(config => ({
    id: generateId('vehicle'),
    plateNumber: config.plateNumber,
    model: config.model,
    capacity: config.capacity,
    routeId: null,
    driverId: null,
    status: 'idle',
    currentStationIndex: 0,
    segmentProgress: 0,
    passengers: 0,
    direction: 'forward'
  }));
}
