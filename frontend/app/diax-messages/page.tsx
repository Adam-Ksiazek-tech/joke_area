"use client";

import { useEffect, useState } from "react";
import { Table, Spin } from "antd";

interface Sender {
  name: string;
  player_id: number;
}

interface Message {
  id: number;
  conversationId: number;
  text: string;
  text_value: number;
  date_raw: string;
  date_beauty: string;
  date_iso: string;
  sender: Sender;
}

interface MessagesResponse {
  count: number;
  offset: number;
  limit: number;
  messages: Message[];
}

export default function DiaxMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/diax/messages`
        );
        if (!res.ok) throw new Error("Błąd pobierania danych");
        const data: MessagesResponse = await res.json();
        setMessages(data.messages);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const columns = [
    { title: "ID", dataIndex: "id", key: "id" },
    { title: "Text", dataIndex: "text", key: "text" },
    { title: "Value", dataIndex: "text_value", key: "text_value" },
    { title: "Date", dataIndex: "date_beauty", key: "date_beauty" },
    { title: "Sender", dataIndex: ["sender", "name"], key: "sender_name" },
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">List Diax Message</h1>

      {loading ? (
        <Spin size="large" />
      ) : (
        <Table
          dataSource={messages.map((msg) => ({ ...msg, key: msg.id }))}
          columns={columns}
          pagination={{ pageSize: 10 }}
        />
      )}
    </div>
  );
}
