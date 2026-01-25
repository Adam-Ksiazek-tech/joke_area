export interface Sender {
  name: string;
  player_id: number;
}

export interface Message {
  id: number;
  conversationId: number;
  text: string;
  text_value: number;
  date_raw: string;
  date_beauty: string;
  date_iso: string;
  sender: Sender;
}

export interface MessagesResponse {
  count: number;
  offset: number;
  limit: number;
  messages: Message[];
}
