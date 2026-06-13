import type { Station } from '../types';

export function initStations(): Station[] {
  const stationsData = [
    { name: '解放碑', x: 200, y: 300, altitude: 250, curveId: 'business' },
    { name: '小什字', x: 260, y: 280, altitude: 240, curveId: 'business' },
    { name: '七星岗', x: 320, y: 260, altitude: 270, curveId: 'mix' },
    { name: '两路口', x: 380, y: 320, altitude: 310, curveId: 'mix' },
    { name: '大坪', x: 460, y: 380, altitude: 290, curveId: 'residential' },
    { name: '石油路', x: 520, y: 350, altitude: 280, curveId: 'residential' },
    { name: '歇台子', x: 580, y: 400, altitude: 300, curveId: 'residential' },
    { name: '石桥铺', x: 640, y: 380, altitude: 320, curveId: 'business' },
    { name: '高庙村', x: 480, y: 450, altitude: 340, curveId: 'residential' },
    { name: '小龙坎', x: 380, y: 480, altitude: 330, curveId: 'mix' },
    { name: '沙坪坝', x: 300, y: 460, altitude: 310, curveId: 'business' },
    { name: '沙坪坝火车站', x: 240, y: 430, altitude: 290, curveId: 'mix' },
    { name: '冉家坝', x: 400, y: 200, altitude: 360, curveId: 'residential' },
    { name: '大龙山', x: 460, y: 230, altitude: 350, curveId: 'residential' },
    { name: '花卉园', x: 520, y: 260, altitude: 330, curveId: 'mix' },
    { name: '黄泥塝', x: 580, y: 220, altitude: 340, curveId: 'residential' },
    { name: '红土地', x: 640, y: 260, altitude: 320, curveId: 'mix' },
    { name: '五里店', x: 700, y: 300, altitude: 280, curveId: 'business' },
    { name: '观音桥', x: 620, y: 320, altitude: 300, curveId: 'business' },
    { name: '华新街', x: 560, y: 290, altitude: 280, curveId: 'mix' },
  ];

  return stationsData.map((s, i) => ({
    id: `st_${i + 1}`,
    name: s.name,
    x: s.x,
    y: s.y,
    altitude: s.altitude,
    waitPassengers: 0,
    curveId: s.curveId,
  }));
}
