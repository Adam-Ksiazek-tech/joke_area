'use client'

import { useState } from 'react'
import { Button, Form, Col, Row, Input, Typography } from 'antd'
import { Checkbox } from 'antd'

const { Title } = Typography

import type { ImportMembersForm } from '@/types/members'

export default function GildiaMemebersImport() {
    const [loading, setLoading] = useState(false)

    const fetchMembers = async (values: ImportMembersForm) => {
        try {
            setLoading(true)

            const params = new URLSearchParams({
                file_path: values.file_path,                
                clear_before: String(values.clear_before),
            })

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/jokes/members/?${params.toString()}`,
                {
                    method: 'POST',
                    headers: {
                        accept: 'application/json',
                    },
                }
            )

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`)
            }

            const data = await res.json()
            console.log('SUCCESS:', data)
        } catch (err) {
            console.error('ERROR:', err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <main style={{ padding: 24 }}>
                <Title level={3}>Members | Import</Title>
            </main>

            <Form
                layout="vertical"
                initialValues={{
                    file_path: '/data/input/members.json',
                    clear_before: false,
                }}
                onFinish={fetchMembers}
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
                <Row>
                    <Col>
                        <Form.Item name="clear_before" valuePropName="checked">
                            <Checkbox>Clear before import</Checkbox>
                        </Form.Item>
                    </Col>                    
                </Row>
            </Form>
        </>
    )
}