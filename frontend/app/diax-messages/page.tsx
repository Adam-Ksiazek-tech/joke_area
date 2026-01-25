"use client";

import { useEffect, useState } from "react";
import { Table, Spin } from "antd";
import { Message, MessagesResponse } from "@/types/diax";

export default function DiaxMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [limit, setLimit] = useState(10);

  const fetchMessages = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/diax/messages?limit=${limit}&offset=${offset}`
        );
        if (!res.ok) throw new Error("Błąd pobierania danych");
        const data = await res.json();
        
        setMessages(data.messages);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchMessages();
  }, [offset, limit]);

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
      <div className="flex gap-2 items-end mb-4">
        {/* tutaj inputy */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="offset"
            className="text-sm font-medium text-gray-700"
          >
            Offset
          </label>
          <input
            type="number"
            value={offset}
            onChange={(e) => setOffset(Number(e.target.value))}
            className="border px-2 py-1 h-9"
            placeholder="Offset"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="limit" className="text-sm font-md text-gray-700">Limit</label>
          <input
            type="number"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="border px-2 py-1 h-9"
            placeholder="Limit"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="limit" className="text-sm invisible">placeholder</label>
          <button
            onClick={fetchMessages}
            className="h-9 bg-blue-500 text-white px-4 rounded-md disabled:opacity-50"
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>
    {loading ? (
      <Spin size="large" />
    ) : (
      <Table
        dataSource={messages.map((msg) => ({ ...msg, key: msg.id }))}
        columns={columns}
        pagination={{
        current: Math.floor(offset / limit) + 1, // obliczamy aktualną stronę
        pageSize: limit,
        showSizeChanger: true, // pozwala użytkownikowi zmienić ilość elementów / page
        pageSizeOptions: ["5", "10", "20", "50"], // opcje do wyboru
        onChange: (page, pageSize) => {
          setOffset((page - 1) * pageSize);
          setLimit(pageSize);
        },
      }}
      />
    )}
    </div>
  );
}
