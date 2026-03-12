"use client";

import { useEffect, useState, useRef } from "react";
import { Table, Spin } from "antd";
import type { ColumnsType } from "antd/es/table";

import { Message, MessagesResponse } from "@/types/diax";

import { EditableCell } from "@/components/EditableCell";
import Clock from "@/components/Clock";



export default function DiaxMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const abortControllerRef = useRef<AbortController | null>(null);
  const tableRef = useRef<HTMLDivElement | null>(null);
  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const exampleRef = useRef(null);  

  
  const handleCellSave = async (record: Message, newValue: number) => {
    
    const oldValue = record.text_value;

    // 1️⃣ optimistic update
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === record.id
          ? { ...msg, text_value: newValue }
          : msg
      )
    );

    try {
      // 2️⃣ PATCH do API
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/diax/messages/${record.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text_value: newValue,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("PATCH failed");
      }
    } catch (error) {
      console.error(error);

      // 3️⃣ rollback jeśli błąd
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === record.id
            ? { ...msg, text_value: oldValue }
            : msg
        )
      );
    }
  };

  const fetchMessages = async () => {
    // ❗ anuluj poprzedni request
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    try {
      const offset = (currentPage - 1) * pageSize;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/diax/messages?limit=${pageSize}&offset=${offset}`,
        { signal: controller.signal }
      );

      if (!res.ok) throw new Error("Fetch failed");

      const data: MessagesResponse = await res.json();

      setMessages(data.messages);
      setTotal(data.count);
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    return () => {
      abortControllerRef.current?.abort();
    }
  }, [currentPage, pageSize]);


  const columns: ColumnsType<Message> = [
    { title: "ID", dataIndex: "id", key: "id" },
    { title: "Text", dataIndex: "text", key: "text" },
    { 
      title: "Value", 
      dataIndex: "text_value", 
      key: "text_value",
      render: (value: number, record: Message) => (
        <EditableCell<Message, number>
          value={value}
          record={record}
          dataIndex="text_value"
          type="number"
          onSave={handleCellSave}
        />
      ),
    },
    { title: "Date", dataIndex: "date_beauty", key: "date_beauty" },
    { title: "Sender", dataIndex: ["sender", "name"], key: "sender_name" },
  ];

  const handleH1Click = () => {
    
    if (!tableRef.current) return;
    tableRef.current.classList.add("ring-4", "ring-blue-400");
    setTimeout(() => {
      tableRef.current?.classList.remove("ring-4", "ring-blue-400");
    }, 600);

    
  };

  const exampleFunction = () => {
    console.log(exampleRef);
    console.log(
      {  
        a11: '***********',
        cur: exampleRef.current
      }
    );
  }
  
  return (
    <div ref={ exampleRef } onClick={ exampleFunction } className="p-4">
      <h1 
        ref={ h1Ref }
        onClick={ handleH1Click }
        className="text-2xl font-bold mb-4">List Diax Message
      </h1>
      <div className="flex gap-2 items-end mb-4">
        
        <div className="flex flex-col gap-1">          
          <button
            onClick={fetchMessages}
            className="h-9 bg-blue-500 text-white px-4 rounded-md disabled:opacity-50"
            disabled={loading}
          >
            Refresh
          </button>          
        </div>
        <Clock mode="red"/>
        {/* <Clock mode="blue"/> */}
      </div>
      <div data-testid="1" ref={tableRef}>
        <Table
          rowKey="id"
          dataSource={messages}
          columns={columns}
          loading={loading}
          rowClassName={(record) =>
            record.text_value === 0 ? "bg-red-200" : ""
          }
          pagination={{
            current: currentPage,
            pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: ["5", "10", "20", "50"],
            onChange: (page, size) => {
              if (size !== pageSize) {
                setCurrentPage(1);
                setPageSize(size);
              } else {
                setCurrentPage(page);
              }
            },
          }}
        />
      </div>
    </div>
  );
}
