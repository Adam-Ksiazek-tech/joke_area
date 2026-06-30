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


export interface EditableCellProps<T, V = T[keyof T]> {
  value: V;
  record: T;
  dataIndex: keyof T;
  onSave: (record: T, newValue: V) => void;
  type?: "number" | "text";
}

//{"status":"ok","inserted":0,"skipped":119,"indexed_solr":0,"total":119}
export interface DiaxImportUploadResponse {
  status: "ok" | "error";
  inserted: number;
  skipped: number;
  indexed_solr: number;
  total: number;
}

export interface DiaxRankingResponse {
  status: "ok" | "error";

  // przykładowe pola – dopasujemy dokładnie po API jak zobaczymy response
  players?: number;
  sum_total?: number;

  file?: string;

  // jeśli backend zwraca listę rankingów (częste case)
  data?: unknown;

  // fallback na pełny payload (bez any)
  [key: string]: string | number | boolean | object | null | undefined;
}