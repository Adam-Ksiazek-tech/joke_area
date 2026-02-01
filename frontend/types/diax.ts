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
  text_value_manual: boolean;
  text_value_updated_at: Date;
}

export interface MessagesResponse {
  count: number;
  offset: number;
  limit: number;
  messages: Message[];
}

export interface MessageBySender {
  query: string;
  count: number;
  messages: Message[];
}


export interface EditableCellProps<T> {
  value: any;
  record: T;
  dataIndex: keyof T;
  onSave: (record: T, newValue: any) => void;
  type?: "number" | "text";
}

