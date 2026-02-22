"use client";

import { useEffect, useState, useRef } from "react";
import { Flex, Space, Col, Row, Card, List, Spin, Typography, Statistic, Select } from "antd";
import type { DiaxTopItem, DiaxTopResponse } from "@/types/widgetTop";
import { FaMedal, FaTrophy, FaGem } from "react-icons/fa";

import styles from './TopWidgetHorizontal.module.css';

const { Title, Text } = Typography;



const rankIcon = (rank: number) => {
  if (rank === 1) return <FaTrophy className="text-yellow-500" />;
  if (rank === 2) return <FaMedal className="text-gray-400" />;
  if (rank === 3) return <FaMedal className="text-amber-600" />;
  return <span className="text-gray-500 font-bold">#{rank}</span>;
};

interface TopWidgetProps {
  apiUrl: string; // `${NEXT_PUBLIC_API_URL}/diax/top`
  defaultLimit?: number;
}


export default function TopWidgetHorizontal({
  apiUrl,
  defaultLimit = 3,
}: TopWidgetProps) {
  const [items, setItems] = useState<DiaxTopItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(defaultLimit);

  const isFetchingRef = useRef(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const fetchTop = async () => {
      if (isFetchingRef.current) return; // ⛔ blokada
      isFetchingRef.current = true;
      setLoading(true);
      try {
        const res = await fetch(
          `${apiUrl}?limit=${limit}`, {
            cache: "no-store",
          }
        );
        
        if (!res.ok) throw new Error("Failed to fetch ranking");

        const data: DiaxTopResponse = await res.json();
        setItems(data.top);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
        isFetchingRef.current = false; // ✅ odblokowanie
        
      }
    };

  useEffect(() => {
    fetchTop()
  }, [apiUrl, limit]);
  useEffect(() => {
    listRef.current?.scrollTo({
      left: 100,
      behavior: "smooth",
    });
  }, [items]);

  return (
    <Flex gap="middle" className="wrapper">
      <div
        ref={listRef}
        style={{ overflowX: "auto", paddingBottom: 4 }}
      >
        <Space size="middle" align="center">
          
            <Title level={4} style={{ margin: 0 }}>
              Diax Ranking
            </Title>
            <Select            
              size="small"
              value={limit}
              onChange={setLimit}
              options={[
                { value: 3, label: "Top 3" },
                { value: 5, label: "Top 5" },
                { value: 10, label: "Top 10" },
              ]}
              style={{ width: 90 }}
            />
            <button onClick={fetchTop}>🔄</button>

        </Space>
      </div>
      <Space 
        size="middle" 
        align="center"
        style={{ overflowX: "auto", paddingBottom: 4 }}
      >
        {items.map((item) => (
          <Card key={item.player_id} size="small" 
            data-card="1"
            className={`${styles.horizontalList}`}
            
          >
            <Space className="h-full flex ">
              {/* Rank + sender */}
              <Space align="center">
                {rankIcon(item.rank)}
                <Text strong>{item.sender_name}</Text>
              </Space>

              {/* Score (na dole) */}
              <Statistic
                value={item.total}
                suffix={
                  <span className="ml-1 text-cyan-500 flex items-center">
                    <FaGem size={18} />
                  </span>
                }
              />
            </Space>
          </Card>         
        ))}
      </Space>
    </Flex>
  );
}
