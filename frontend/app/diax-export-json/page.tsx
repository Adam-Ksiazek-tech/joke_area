"use client";

import { useEffect, useState } from "react";
import { Typography, message, Spin, Collapse, Divider, Input, Button, Checkbox } from "antd";
import { DiaxRankingResponse, RankingItem } from "@/types/diax";

const { Title, Paragraph } = Typography;

export default function DiaxExportRankingJSON() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<DiaxRankingResponse | null>(null);

    
    const [onlyPositive, setOnlyPositive] = useState(true);

    const getTodayFileName = () => {
        const now = new Date();

        const dd = String(now.getDate()).padStart(2, "0");
        const mm = String(now.getMonth() + 1).padStart(2, "0");
        const yyyy = now.getFullYear();

        return `diax_ranking_${dd}_${mm}_${yyyy}.json`;
    };
    const [fileName, setFileName] = useState(getTodayFileName);

    const ranking: RankingItem[] = data?.ranking ?? [];

    useEffect(() => {
        const load = async () => {
            setLoading(true);

            try {
                const url = new URL(
                    `${process.env.NEXT_PUBLIC_API_URL}/diax/ranking`
                );
                url.searchParams.set("include_zero", String(!onlyPositive));

                const res = await fetch(
                    url.toString(),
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
    }, [onlyPositive]);

    const handleSave = () => {
        if (!data) return;

        const blob = new Blob(
            [JSON.stringify(filtered, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = fileName.endsWith(".json")
            ? fileName
            : `${fileName}.json`;

        a.click();

        URL.revokeObjectURL(url);

        message.success("File saved");
    };

    return (
        <main style={{ padding: 24 }}>
            <Title level={3}>Diax Export Ranking | JSON View</Title>

            {loading && <Spin />}

            {!loading && data && (
                <>
                    <Divider />

                    <Input
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        style={{ marginBottom: 12 }}
                    />

                    <Checkbox
                        checked={onlyPositive}
                        onChange={(e) => setOnlyPositive(e.target.checked)}
                    >
                        Zapisz tylko wyniki &gt; 0
                    </Checkbox>

                    <div style={{ marginTop: 12 }}>
                        <Button type="primary" onClick={handleSave}>
                            Save JSON
                        </Button>
                    </div>

                    <Divider />

                    <Collapse
                        defaultActiveKey={["1"]}
                        items={[
                            {
                                key: "1",
                                label: "Filtered ranking",
                                children: (
                                    <Paragraph code>
                                        {JSON.stringify(ranking, null, 2)}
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