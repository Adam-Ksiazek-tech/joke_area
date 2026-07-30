"use client";

import { useState } from "react";
import { Upload, Button, message, Typography, Divider } from "antd";

import { UploadOutlined } from "@ant-design/icons";

import type { UploadFile } from "antd";
import type { DiaxImportUploadResponse } from "@/types/diax";

const { Title, Text, Paragraph } = Typography;

type UploadStatus = "idle" | "uploading" | "success" | "error";

export default function DiaxImportUpload() {
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<DiaxImportUploadResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<UploadStatus>("idle");

    const handleUpload = async () => {
        const file = fileList[0];

        if (!file) {
            message.warning("Wybierz plik JSON");
            return;
        }

        setLoading(true);
        setStatus("uploading");
        setResponse(null);
        setError(null);

        try {
            const formData = new FormData();
            // formData.append("file", file as any);
            formData.append("file", file as unknown as File);

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/diax/import-json-upload`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            // const data = await res.json();
            const data: DiaxImportUploadResponse = await res.json();

             if (!res.ok) {
                throw new Error(
                    (data as any)?.detail || `Server error: ${res.status}`
                );
            }

            setResponse(data);
            setStatus("success");
            message.success("Import successful!");
        } catch (err: unknown) {
            const errorMessage =
            err instanceof Error ? err.message : "Unknown error";

            setError(errorMessage);
            setStatus("error");
            message.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <Upload
                beforeUpload={(file) => {
                    setFileList([file]);
                    return false;
                }}
                fileList={fileList}
                onRemove={() => setFileList([])}
                accept=".json"
            >
                <Button icon={<UploadOutlined />}>
                    Select JSON file
                </Button>
            </Upload>

            <div style={{ marginTop: 16 }}>
                <Button
                    type="primary"
                    onClick={handleUpload}
                    loading={loading}
                    disabled={!fileList.length}
                >
                    Upload & Import
                </Button>
            </div>

            {/* 2. STATUS Z BACKENDU */}
            {response && (
                <>
                    <Divider />
                    <Title level={4}>Import result</Title>

                    <Text>
                        Status:{" "}
                        <Text type={response.status === "ok" ? "success" : "danger"}>
                            {response.status}
                        </Text>
                    </Text>

                    <div style={{ marginTop: 8 }}>
                        <Text>Inserted: {response.inserted}</Text><br />
                        <Text>Skipped: {response.skipped}</Text><br />
                        <Text>Total: {response.total}</Text>
                    </div>
                </>
            )}

            {/* 3. ERROR UI */}
            {error && (
                <>
                    <Divider />
                    <Text type="danger">
                        Error: {error}
                    </Text>
                </>
            )}

            {/* 5. BONUS: status badge */}
            <Divider />

            <Text>
                Current status:{" "}
                <Text strong>
                    {status.toUpperCase()}
                </Text>
            </Text>
        </div>
    );
}