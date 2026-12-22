export type PageMedia = {
    image: string;
    alt: string;
    video: string;
};

type CardStat = {
    main_text: string;
    sub_text: string;
};

export type CardInfo = {
    address: string;
    description: string;
    extra_link: string;
    media: PageMedia[];
    short_description: string;
    stats: CardStat[];
    title_to_display: string;
};

export type CardsInfo = ReadonlyMap<string, CardInfo>;
