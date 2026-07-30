"use client";

import { Typography } from "antd";
import DiaxImportUpload from "@/components/DiaxImportUpload";

const { Title, Text } = Typography;

export default function DiaxUploadJsonPage() {

    return (
        <main style={{ padding: 24 }}>
            <Title level={3}>Diax JSON Upload (NEW FLOW)</Title>

            <Text type="secondary">
                Upload JSON file directly to backend importer (no file path required)
            </Text>

            <div style={{ marginTop: 24 }}>
                <DiaxImportUpload />
            </div>
        </main>
        
    );
}