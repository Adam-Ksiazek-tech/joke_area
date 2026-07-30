"use client";

import { ExportRankingFormValues, DiaxExportRankingResponse }  from "@/types/exportRanking"

import { useState } from "react";
import { Form, Row, Col, Input, Button, Typography, message } from "antd";
import { Divider, Descriptions, Tag, Collapse } from "antd";
import { DownloadOutlined } from "@ant-design/icons";

const { Title, Paragraph, Text } = Typography;

export default function DiaxExportRanking() {

    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<DiaxExportRankingResponse | null> (null);

    const today = new Date().toISOString().slice(0,10);
    const defaultRankingPath = `/data/output/diax_ranking_${today}.txt`;
    
    const onExport = async(values: ExportRankingFormValues) => {
        setLoading(true);
        
        try {
            const params = new URLSearchParams({
                output_file: values.file_path,
            });

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/diax/export-ranking?${params.toString()}`,                
                {
                    method: "POST",
                }
            );


            if (!response.ok) {
                throw new Error("Export failed");
            }

            message.success("Ranking exported successfully.");
            
            const data: DiaxExportRankingResponse  = await response.json();
            setResponse(data);


        } catch (err) {
            console.error(err);
            message.error("Export failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="diaxExportRanking" style={{ padding: 24 }}>
            <Title level={3}>Diax Export Ranking | Txt Format</Title>

            <Form
                layout="vertical"
                initialValues={{ file_path: defaultRankingPath }}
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

            {/* RESPONSE SECTION */}
            {response && (
                <>
                    <Divider />

                    <Title level={4}>Response from API</Title>

                    <Descriptions
                        bordered
                        size="small"
                        column={1}
                    >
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

                        <Descriptions.Item label="Sum total">
                            {response.sum_total}
                        </Descriptions.Item>
                    </Descriptions>

                    <Collapse
                        style={{ marginTop: 16 }}
                        items={[
                            {
                                key: "raw",
                                label: "Raw response (JSON)",
                                children: (
                                    <Paragraph code>
                                        {JSON.stringify(response, null, 2)}
                                    </Paragraph>
                                ),
                            },
                        ]}
                    />
                </>
            )}
        </main>

    )
}