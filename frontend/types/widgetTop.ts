export interface DiaxTopItem {
  rank: number;
  sender_name: string;
  player_id: string;
  total: number;
}

export interface DiaxTopResponse {
  status: "ok";
  limit: number;
  count: number;
  top: DiaxTopItem[];
}
