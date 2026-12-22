interface Label {
    position: [number, number, number];
    rotation: number;
    text: { ru: string; en: string };
    size: number;
}

const config: Label[] = [
    {
        position: [-1650.3, 45.3, 238.9],
        rotation: 0.4,
        text: { ru: 'Калининградский залив', en: 'Kaliningrad Lagoon' },
        size: 20,
    },
    {
        position: [-2035.3, 45.3, 488.9],
        rotation: 0.9,
        text: { ru: 'Вислинский залив', en: 'Vistula Lagoon' },
        size: 20,
    },
    {
        position: [-795.3, 45.3, -588.9],
        rotation: 0.6,
        text: { ru: 'Куршский залив', en: 'Curonian Lagoon' },
        size: 20,
    },
    {
        position: [-1236.1, 55.2, 48.2],
        rotation: 0,
        text: { ru: 'Калининград', en: 'Kaliningrad' },
        size: 60,
    },
    {
        position: [-1946.1, 50.2, 188.2],
        rotation: 1.1,
        text: { ru: 'Балтийск', en: 'Baltiysk' },
        size: 40,
    },
    {
        position: [-1146.1, 80.2, 658.2],
        rotation: -0.1,
        text: { ru: 'Багратионовск', en: 'Bagrationovsk' },
        size: 40,
    },
    {
        position: [-1635.3, 60.3, 348.9],
        rotation: 0,
        text: { ru: 'Ладушкин', en: 'Ladushkin' },
        size: 40,
    },
    {
        position: [132.0, 54.3, 190.5],
        rotation: 0,
        text: { ru: 'Черняховск', en: 'Chernyakhovsk' },
        size: 40,
    },
    {
        position: [-657.0, 50.3, 183.5],
        rotation: -0.1,
        text: { ru: 'Гвардейск', en: 'Gvardeysk' },
        size: 40,
    },
    {
        position: [377.0, 73.3, 653.5],
        rotation: 0,
        text: { ru: 'Озерск', en: 'Ozyorsk' },
        size: 40,
    },
    {
        position: [587.0, 59.3, 303.5],
        rotation: 0,
        text: { ru: 'Гусев', en: 'Gusev' },
        size: 40,
    },
    {
        position: [1000.0, 59.3, 203.5],
        rotation: 0,
        text: { ru: 'Нестеров', en: 'Nesterov' },
        size: 40,
    },
];

export default config;
