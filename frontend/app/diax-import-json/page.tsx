"use client";

import { useState } from "react";
import {
    Form,
    Input,
    Button,
    Row,
    Col,
    message,
    Typography,
    Divider,
} from "antd";

const { Title, Text, Paragraph } = Typography;

export default function DiaxImportJson() {
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<any>(null);

    const onFinish = async (values: { file_path: string }) => {
        setLoading(true);
        setResponse(null);

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/diax/import-json`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ file_path: values.file_path }),
                }
            );

            if (!res.ok) {
                throw new Error(`Server error: ${res.status}`);
            }

            const data = await res.json();

            setResponse(data);
            message.success("Import successful!");
        } catch (err: any) {
            message.error(`Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={{ padding: 24 }}>
            {/* TYPOGRAPHY TITLE */}
            <Title level={3}>Diax Import JSON</Title>

            <Form
                layout="vertical"
                initialValues={{ file_path: "./data/input/diax_data.json" }}
                onFinish={onFinish}
            >
                <Row gutter={16} align="bottom">
                    <Col span={16}>
                        <Form.Item
                            label="File Path"
                            name="file_path"
                            rules={[{ required: true }]}
                        >
                            <Input />
                        </Form.Item>
                    </Col>

                    <Col span={8}>
                        <Form.Item label=" " colon={false}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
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

                    <Paragraph>
                        <Text strong>Status:</Text>{" "}
                        <Text type="success">OK</Text>
                    </Paragraph>

                    <Paragraph>
                        <Text strong>Raw response:</Text>
                    </Paragraph>

                    <Paragraph code>
                        {JSON.stringify(response, null, 2)}
                    </Paragraph>
                </>
            )}
        </main>
    );
}
