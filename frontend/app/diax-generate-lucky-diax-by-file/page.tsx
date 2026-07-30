"use client";

import { useState } from "react";
import { Upload, Typography, message, Card, Button, Input } from "antd";
import type { UploadProps } from "antd";

import type {
    LuckyDiaxPayload,
    LuckyDiaxResponse,
} from "@/frontend/types/luckyDiax";

const { Title } = Typography;
const { TextArea } = Input;

export default function GenerateLuckyDiaxByFile() {
    const [fileContent, setFileContent] = useState<string>("");
    const [jsonData, setJsonData] = useState<LuckyDiaxPayload | null>(null);
    const [fileName, setFileName] = useState<string>("file.txt");

    const [apiResponse, setApiResponse] = useState<LuckyDiaxResponse | null>(null);
    const [loading, setLoading] = useState(false);

    const isValidJson = jsonData !== null;

    const props: UploadProps = {
        beforeUpload: (file) => {
            const isText =
                file.type === "text/plain" ||
                file.name.endsWith(".json") ||
                file.name.endsWith(".txt");

            if (!isText) {
                message.error("Only .txt or .json files are allowed");
                return Upload.LIST_IGNORE;
            }

            const reader = new FileReader();

            reader.onload = (e) => {
                const content = e.target?.result as string;

                try {
                    const parsed = JSON.parse(content) as LuckyDiaxPayload;

                    setJsonData(parsed);
                    setFileContent(content);
                    setFileName(file.name);
                    
                } catch {
                    message.error("Invalid JSON file");
                    setJsonData(null);
                }
            };

            reader.onerror = () => {
                message.error("Failed to read file");
            };

            reader.readAsText(file);

            return false;
        },
        showUploadList: true,
        maxCount: 1,
    };

    const handleProcess = async () => {
        try {
            if (!jsonData) {
                message.error("No valid JSON loaded");
                return;
            }

            setLoading(true);
            setApiResponse(null); // 👈 reset poprzedniego wyniku

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/lucky-diax/draw`,
                {
                    method: "POST",
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(jsonData),
                }
            );

            if (!res.ok) {
                throw new Error(`HTTP error: ${res.status}`);
            }

            const data: LuckyDiaxResponse = await res.json();

            setApiResponse(data);
        } catch (err) {
            console.error(err);
            message.error("Processing failed");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || "edited-file.txt";
        a.click();

        URL.revokeObjectURL(url);

        message.success("File saved");
    };

    return (
        <main style={{ padding: 24 }}>
            <Title level={3}>Generate Lucky Diax by File</Title>

            <Upload {...props}>
                <button
                    style={{
                        padding: "8px 16px",
                        border: "1px solid #d9d9d9",
                        borderRadius: 6,
                        cursor: "pointer",
                        background: "white",
                    }}
                >
                    Upload file
                </button>
            </Upload>

            {fileContent && (
                <Card style={{ marginTop: 20 }} title="File preview (editable)">
                    <TextArea
                        value={fileContent}
                        onChange={(e) => setFileContent(e.target.value)}
                        rows={12}
                    />

                    <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
                        <Button 
                            type="primary" 
                            onClick={handleProcess}
                            disabled={!jsonData}
                            loading={loading}
                        >
                            Process Lucky Diax
                        </Button>

                        <Button onClick={handleSave}>
                            Save file
                        </Button>
                    </div>

                    {apiResponse && (
                        <Card style={{ marginTop: 20 }} title="Lucky Diax Result">
                            <div>
                                🏆 <b>Winner:</b> {apiResponse.winner}
                            </div>
                        </Card>
                    )}
                </Card>
            )}
        </main>
    );
}