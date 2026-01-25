"use client";

import { useState } from "react";
import { Form, Input, Button, Row, Col, message } from "antd";


export default function DiaxImportJson() {
    const file_path = './data/input/diax_data.json'
    
    const [loading, setLoading] = useState(false);


    const onFinish = async (values: { file_path: string }) => {
        setLoading(true);
        
        console.log({
            a1: '*******',
            values,
        })

        try {
            const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/diax/import-json`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ file_path: values.file_path }),
            });

            if (!res.ok) throw new Error(`Server error: ${res.status}`);

            const data = await res.json();
            message.success("Import successful!");
            console.log("Response:", data);
            } catch (err: any) {
            console.error(err);
            message.error(`Error: ${err.message}`);
            } finally {
            setLoading(false);
            }
        };

    return (
        <main className="">
            <h1 className="font-bold text-2xl">Diax Import JSON</h1>

            <Form
                layout="vertical"
                initialValues={{ file_path: "./data/input/diax_data.json" }}
                onFinish={onFinish}                
            >
                <Row className="p-4" gutter={16} align="bottom" justify="center"> 
                    <Col style={{ width: "60vw" }}>
                        <Form.Item
                            label="File Path"
                            name="file_path"
                            rules={[{ required: true, message: "File path is required" }]}
                            >
                            <Input />
                            </Form.Item>
                    </Col>
                    <Col style={{ width: "20vw" }}>
                        <Form.Item 
                            label={null}
                            colon={false}
                            className="no-max-width"
                        >
                            <div className="min-w-[60px]">
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={loading}
                                    className="w-full"
                                >
                                    Execute
                                </Button>
                            </div>
                            
                            </Form.Item>
                    </Col>
                </Row>
            </Form>
        </main>
    );
}