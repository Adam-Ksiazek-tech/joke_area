"use client";

import { ExportJSONFormValues, DiaxExportJSONResponse }  from "@/types/exportRanking"

import { useState } from "react";
import { Form, Row, Col, Input, Button, Typography, message } from "antd";
import { Divider, Descriptions, Tag } from "antd";
import { DownloadOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function DiaxExportJson() {

    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<DiaxExportJSONResponse | null>(null);

    const today = new Date().toISOString().slice(0, 10);
    const defaultPath = `/data/output/diax_uczestnicy_${today}.txt`;

    const onExport = async (values: ExportJSONFormValues) => {
        setLoading(true);

        try {
            
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/diax/export-json`,
                { method: "POST" }
            );

            if (!res.ok) {
                throw new Error("Export failed");
            }

            const data: DiaxExportJSONResponse = await res.json();
            setResponse(data);

            message.success("JSON export generated successfully");
        } catch (err) {
            console.error(err);
            message.error("Export failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={{ padding: 24 }}>
            <Title level={3}>Diax Export Ranking | Tuple Format</Title>

            <Form
                layout="vertical"
                initialValues={{ file_path: defaultPath }}
                onFinish={onExport}
            >
                <Row gutter={16} align="bottom">
                    <Col span={16}>
                        <Form.Item
                            label="File Path"
                            name="file_path"
                            rules={[{ required: true }]}
                        >
                            <Input
                                prefix={<DownloadOutlined />}
                                placeholder="Export file path"
                            />
                        </Form.Item>
                    </Col>

                    <Col span={8}>
                        <Form.Item label=" " colon={false}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                                icon={<DownloadOutlined />}
                            >
                                Execute
                            </Button>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>

            {response && (
                <>
                    <Divider />

                    <Descriptions bordered size="small" column={1}>
                        <Descriptions.Item label="Status">
                            <Tag color={response.status === "ok" ? "green" : "red"}>
                                {response.status}
                            </Tag>
                        </Descriptions.Item>

                        <Descriptions.Item label="Output file">
                            <Text code>{response.file}</Text>
                        </Descriptions.Item>

                        <Descriptions.Item label="Players">
                            {response.players}
                        </Descriptions.Item>

                        
                    </Descriptions>
                </>
            )}
        </main>
    );
}