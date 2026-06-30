"use client";

import { useEffect, useState } from "react";
import { Typography, message, Spin, Collapse, Divider } from "antd";
import { DiaxRankingResponse } from "@/types/diax";

const { Title, Paragraph } = Typography;

export default function DiaxExportRankingJSON() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<DiaxRankingResponse | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);

            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/diax/ranking`,
                    {
                        method: "GET",
                        headers: {
                            accept: "application/json",
                        },
                    }
                );

                if (!res.ok) {
                    throw new Error("Failed to fetch ranking");
                }

                const json: DiaxRankingResponse = await res.json();
                setData(json);

            } catch (err) {
                console.error(err);
                message.error("Failed to load ranking");
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    return (
        <main style={{ padding: 24 }}>
            <Title level={3}>Diax Export Ranking | JSON View</Title>

            {loading && <Spin />}

            {!loading && data && (
                <>
                    <Divider />

                    <Collapse
                        defaultActiveKey={["1"]}
                        items={[
                            {
                                key: "1",
                                label: "Raw JSON response",
                                children: (
                                    <Paragraph code>
                                        {JSON.stringify(data, null, 2)}
                                    </Paragraph>
                                ),
                            },
                        ]}
                    />
                </>
            )}
        </main>
    );
}