"use client";

import { useEffect, useState } from "react";
import { Card, List, Spin, Typography, Statistic, Select } from "antd";
import type { DiaxTopItem, DiaxTopResponse } from "@/types/widgetTop";

const { Title, Text } = Typography;

interface TopWidgetProps {
  apiUrl: string; // `${NEXT_PUBLIC_API_URL}/diax/top`
  defaultLimit?: number;
}

export default function TopWidget({
  apiUrl,
  defaultLimit = 3,
}: TopWidgetProps) {
  const [items, setItems] = useState<DiaxTopItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(defaultLimit);

  useEffect(() => {
    const fetchTop = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${apiUrl}?limit=${limit}`);
        if (!res.ok) throw new Error("Failed to fetch ranking");

        const data: DiaxTopResponse = await res.json();
        setItems(data.top);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTop();
  }, [apiUrl, limit]);

  return (
    <Card
      title={
        <div className="flex justify-between items-center">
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
        </div>
      }
      style={{ width: 320 }}
    >
      {loading ? (
        <Spin />
      ) : (
        <List
          dataSource={items}
          renderItem={(item) => (
            <List.Item>
              <div className="flex justify-between w-full">
                <Text strong>
                  {item.rank}. {item.sender_name}
                </Text>
                <Statistic
                  value={item.total}
                  valueStyle={{ fontSize: 16 }}
                />
              </div>
            </List.Item>
          )}
        />
      )}
    </Card>
  );
}
