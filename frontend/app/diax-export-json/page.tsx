"use client";

import { useState } from "react";
import { Form, Row, Col, Input, Button, Typography, message } from "antd";
import { Divider, Descriptions, Tag, Collapse } from "antd";
import { DownloadOutlined } from "@ant-design/icons";

const { Title, Paragraph, Text } = Typography;


export default function DiaxExportRankingJSON() {

    return (
        <main className="diaxExportRanking" style={{ padding: 24 }}>
            <Title level={3}>Diax Export Ranking | JSON Format</Title>
        </main>
    )
}