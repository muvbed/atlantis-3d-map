type TileGroupConfig = {
    regex: RegExp;
    lowPath: string;
    highPath?: string;
    maskLowPath?: string;
    maskHighPath?: string;
    renumber?: Readonly<Record<number, number>>;
    overseas?: boolean;
};

const LOW = '/images/map/low';
const HIGH = '/images/map/high';

const region = (
    name: string,
    {
        dir = name.replace(/_(\d)$/, '/$1'),
        highName = name,
        masks = false,
        ...rest
    }: {
        dir?: string;
        highName?: string;
        masks?: boolean;
        renumber?: Record<number, number>;
    } = {},
): TileGroupConfig => ({
    regex: new RegExp(`^Tile_${name}_(\\d{4})(?:\\d{3})?$`, 'i'),
    lowPath: `${LOW}/albedo/Tile_${name.replace(/_(\d)$/, 'B_$1')}_Albedo_Low.ktx2`,
    highPath: `${HIGH}/albedo/${dir}/Tile_${highName}_Albedo_`,
    ...(masks && {
        maskLowPath: `${LOW}/emission/Tile_${name}_Mask_Low.ktx2`,
        maskHighPath: `${HIGH}/emission/${dir}/Tile_${name}_Mask_`,
    }),
    ...rest,
});

const building = (regex: RegExp, file: string): TileGroupConfig => ({
    regex,
    lowPath: `${LOW}/albedo/${file}.ktx2`,
});

const TILE_GROUPS: TileGroupConfig[] = [
    region('GlobalMap_1'),
    region('GlobalMap_2'),
    region('GlobalMap_3'),
    region('GlobalMap_4'),
    region('Gvar_1', { dir: 'Gvar', masks: true }),
    region('Bag_1', { highName: 'BagB_1', masks: true }),
    region('Bag_2', { masks: true }),
    region('Gus_1', {
        dir: 'Gus',
        masks: true,
        renumber: {
            1044: 1043,
            1045: 1044,
            1046: 1045,
            1047: 1046,
            1048: 1047,
        },
    }),
    region('Chern_Ozer_1', { masks: true }),
    region('Chern_Ozer_2', { masks: true }),
    region('Slav_1', { masks: true }),
    region('Slav_2', { masks: true }),
    region('Slav_3', { masks: true }),
    region('Slav_4', { masks: true }),
    region('FoodLim_1', { dir: 'FoodLim' }),
    region('Compl_1', { dir: 'Compl', highName: 'ComplB_1' }),
    region('Frens_1', { dir: 'Frens' }),
    building(/^Tile_ComplBuild_1_1001$/i, 'bagr_build'),
    building(/^Tile_Frens_Build_1_1001$/i, 'Frens_Build'),
    building(/^FoodLim_Build$/i, 'FoodLim_Build'),
    building(/^Tile_BSU_Build_1_\d{4}$/i, 'Tile_Bsu_1_Albedo_Low'),
    building(/^Tile_BSU_Build_2_\d{4}$/i, 'Tile_Bsu_2_Albedo_Low'),
    building(/^Tile_AMilk_Build_1_\d{4}$/i, 'Tile_AMilk_1_Albedo_Low'),
    {
        regex: /^Tile_Overseas_1_\d{7}$/i,
        lowPath: `${HIGH}/albedo/overseas/Tile_Overseas_1_1001.ktx2`,
        overseas: true,
    },
];

export function findTile(meshName: string) {
    for (const group of TILE_GROUPS) {
        const match = meshName.match(group.regex);

        if (!match) continue;

        const number = Number(match[1]);
        const file = `${group.renumber?.[number] ?? number}.ktx2`;

        return {
            group,
            highUrls: [group.highPath, group.maskHighPath]
                .filter(path => path !== undefined)
                .map(path => path + file),
        };
    }

    return null;
}
