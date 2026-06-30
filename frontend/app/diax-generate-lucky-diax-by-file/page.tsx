"use client";

import { useState } from "react";
import { Upload, Typography, message, Card, Button, Input } from "antd";
import type { UploadProps } from "antd";

const { Title } = Typography;
const { TextArea } = Input;

export default function GenerateLuckyDiaxByFile() {
    const [fileContent, setFileContent] = useState<string>("");
    const [fileName, setFileName] = useState<string>("file.txt");
    const [processed, setProcessed] = useState(false);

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
                setFileContent(content || "");
                setFileName(file.name);
                setProcessed(false);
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

    const handleProcess = () => {
        setProcessed(true);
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
                        <Button type="primary" onClick={handleProcess}>
                            Process Lucky Diax
                        </Button>

                        <Button onClick={handleSave}>
                            Save file
                        </Button>
                    </div>

                    {processed && (
                        <div style={{ marginTop: 16, fontWeight: 500 }}>
                            Processing done
                        </div>
                    )}
                </Card>
            )}
        </main>
    );
}