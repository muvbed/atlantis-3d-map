import type { Vec3 } from '@/views/NewMap/components/Map/Scene/cameraConfig';

export interface MapObject {
    position: Vec3;
    rotation: Vec3;
    slug: string;
    highOnly?: boolean;
    zoomDistance?: number;
}

export const objects: MapObject[] = [
    {
        position: [-1684.7, 46.3, 388.9],
        rotation: [-0.87, -10.17, -0.08],
        slug: 'ООО «Водный мир»',
        highOnly: true,
    },
    {
        position: [-1683.8, 46.6, 388.7],
        rotation: [-0.87, -10.07, -0.08],
        slug: 'ООО «Калининградский Мукомол»',
        highOnly: true,
    },
    {
        position: [-1681.0, 47.5, 388.9],
        rotation: [-0.87, -8.95, -0.08],
        slug: 'Роботизированный склад',
        highOnly: true,
    },
    {
        position: [-1681.3, 47.1, 390.5],
        rotation: [-0.87, -8.95, -0.08],
        slug: 'ООО «Кенигсбергер Хандельсконтор»',
        highOnly: true,
    },
    {
        position: [-1681.7, 46.8, 389.7],
        rotation: [-0.87, -8.8, -0.08],
        slug: 'ООО «ГК Атлантис»',
        highOnly: true,
    },
    {
        position: [-1682.5, 47, 388.7],
        rotation: [-0.27, -10.0, -0.08],
        slug: 'ООО «ГК Атлантис»',
        zoomDistance: 15,
    },
    {
        position: [-1238.2, 43.4, 114.7],
        rotation: [-0.87, -10.07, -0.08],
        slug: 'ООО «Комплекс Фудc Лимитед»',
    },
    {
        position: [-1312.5, 46.5, 413.2],
        rotation: [-0.87, -10.07, -0.08],
        slug: 'ООО «Атлантис Хлеб»',
    },
    {
        position: [-1311.9, 46.5, 411.0],
        rotation: [-0.87, -10.37, -0.08],
        slug: 'ООО «Атлантис Бетон»',
    },
    {
        position: [69.3, 50.3, 256.7],
        rotation: [-0.87, -10.07, -0.08],
        slug: 'ООО «Калининград Френч Фрайз»',
    },
    {
        position: [722.0, 61.7, 475.7],
        rotation: [-0.77, -9.92, -0.08],
        slug: 'ООО «Атлантис Бетон»',
    },
];

export const places: Vec3[] = [
    [-1286.1, 65.2, 88.2],
    [-1946.1, 60.2, 208.2],
    [-1146.1, 90.2, 723.2],
    [-1650.3, 70.3, 398.9],
    [137.0, 64.3, 243.5],
    [-664.0, 60.3, 209.5],
];
