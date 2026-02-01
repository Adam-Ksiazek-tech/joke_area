"use client";

import { useEffect, useState } from "react";
import { Form, Input, Button, Row, Col, message } from "antd";
import { Table, Spin } from "antd";

import { Message, MessageBySender } from "@/types/diax";
import SumValue from "@/components/SumValue";

export default function DiaxBySender() {
    const [sender, setSender] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);

    const data = [
        {
            key: '1',
            name: 'Name 1',
            age: 10,
            address: 'adress 1',
        },
        {
            key: '2',
            name: 'Name 2',
            age: 12,
            address: 'adress 2',
        }
    ]

    const fetchMessages = async (senderValue: string, signal?: AbortSignal) => {
        if (!senderValue) {
            setMessages([]);
            return;
        }
        setLoading(true);
        try {
            
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/diax/by-sender?sender=${encodeURIComponent(senderValue)}`,
                { signal }
            );

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data: MessageBySender = await res.json();
            console.log("Odpowiedź z API:", data);

            setMessages(data.messages);

        } catch (error) {
            console.error("Błąd podczas pobierania danych:", error);
        } finally {
            setLoading(false);
        }

     
    }
    useEffect(()=> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            fetchMessages(sender, controller.signal);
        }, 400);

        return () => {
            controller.abort();
            clearTimeout(timeoutId);
        };
    }, [sender]);

    const columns = [
    {
        title: 'Sender',
        dataIndex: ['sender', 'name'], // jeśli Sender ma np. pole name
        key: 'sender',
        render: (name, record) => (
            <a onClick={() => console.log('Kliknięto rekord:', record)}>
                {name}
            </a>
        )
    },
    {
        title: 'Text',
        dataIndex: 'text',
        key: 'text'
    },
    {
        title: 'Value',
        dataIndex: 'text_value',
        key: 'text_value'
    },
    {
        title: 'Manual?',
        dataIndex: 'text_value_manual',
        key: 'manual',
        render: (val: boolean) => val ? "Yes" : "No"
    },
    {
        title: 'Date',
        dataIndex: 'date_beauty', // ładna data
        key: 'date'
    }
];

    return (
        
        <div className="p-4">                    
            <h1 className="text-2xl font-bold mb-4">Diax By Sender</h1>
            <div className="flex gap-2 items-end mb-4"></div>
            <Form>
                <Form.Item label="Sender" name="sender"
                    rules={
                        [{
                            required: true, message: 'Pole Sender jest polem wymaganym!'
                        }]
                    }
                >
                    <Input placeholder="Sender" 
                        value={sender}
                        onChange={(e) => setSender(e.target.value)}
                    ></Input>
                </Form.Item>
                <SumValue messages={messages} />
            </Form>
            <div className="flex gap-2 items-end mb-4"></div>
            <Table
                dataSource={messages}
                columns={columns}
                rowKey="id"
                loading={loading}
            >
                
            </Table>

        </div>
    

    )    
}