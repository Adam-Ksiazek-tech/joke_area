type LuckyDiaxPayload = {
    status: string;
    date: {
        date_beauty: string;
        without_separator: string;
    };
    players: number;
    sum_total: number;
    count: number;
    ranking: {
        rank: number;
        sender_name: string;
        total: number;
    }[];
};

export type LuckyDiaxResponse = {
    draw_date: string;
    draw_date_number: number;
    total_points: number;
    checksum: number;
    participants_count: number;
    winner_index: number;
    winner: string;
};