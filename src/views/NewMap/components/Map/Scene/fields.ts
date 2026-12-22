export const BASE_FIELDS = ['r', 'g', 'b', 'a'] as const;
export type Field = (typeof BASE_FIELDS)[number];

export const FIELD_COLORS = {
    r: '#00fff9',
    g: '#facc25',
    b: '#7725fa',
    a: '#fa2549',
    rg: '#7de68f',
    rb: '#3c92fa',
    gb: '#b97990',
};

export type FieldGroupType = keyof typeof FIELD_COLORS;

export const FIELD_OPTIONS = [
    {
        field: 'r',
        label: { ru: 'Пшеница озимая', en: 'Winter wheat' },
        color: FIELD_COLORS.r,
    },
    {
        field: 'g',
        label: { ru: 'Пшеница яровая', en: 'Spring wheat' },
        color: FIELD_COLORS.g,
    },
    {
        field: 'b',
        label: { ru: 'Картофель', en: 'Potatoes' },
        color: FIELD_COLORS.b,
    },
    {
        field: 'a',
        label: { ru: 'Пустые поля', en: 'Fallow fields' },
        color: FIELD_COLORS.a,
    },
    {
        field: 'all',
        label: { ru: 'Все поля', en: 'All fields' },
        color: '#dddddd',
    },
] as const;

export const allFieldsActive = (fields: readonly Field[]) =>
    BASE_FIELDS.every(field => fields.includes(field));

export const changeFields = (
    current: readonly Field[],
    field: Field | 'all',
    checked: boolean,
): Field[] =>
    BASE_FIELDS.filter(key =>
        field === 'all' || field === key ? checked : current.includes(key),
    );
