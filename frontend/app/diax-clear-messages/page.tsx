"use client";

import { Button, Popconfirm, message, Typography } from "antd";
import { useState } from "react";

const { Title, Text } = Typography;

export default function DeleteMessages() {
    const [loading, setLoading] = useState(false);
    const [deletedCount, setDeletedCount] = useState<number | null>(null);

    const handleDelete = async () => {
        setLoading(true);
        setDeletedCount(null);

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/diax/clear-messages`,
                {
                    method: "DELETE",
                }
            );

            if (!res.ok) {
                throw new Error(`API error: ${res.status}`);
            }

            const data: {
                status: string;
                deleted_count: number;
            } = await res.json();

            if (data.status === "ok") {
                setDeletedCount(data.deleted_count);
                message.success(
                    `Usunięto ${data.deleted_count} wiadomości`
                );
            } else {
                message.warning("Operacja zakończona bez statusu OK");
            }
        } catch (err: any) {
            message.error(err.message ?? "Błąd podczas usuwania danych");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 16 }}>
            <Title level={2}>Delete Messages</Title>

            <Popconfirm
                title="Czy na pewno chcesz usunąć wszystkie wiadomości?"
                description="Tej operacji nie można cofnąć."
                onConfirm={handleDelete}
                okText="Tak, usuń"
                cancelText="Anuluj"
                okButtonProps={{ danger: true }}
            >
                <Button
                    danger
                    type="primary"
                    loading={loading}
                >
                    Usuń wszystkie dane
                </Button>
            </Popconfirm>

            {deletedCount !== null && (
                <div style={{ marginTop: 16 }}>
                    <Text type="secondary">
                        Usuniętych rekordów: <b>{deletedCount}</b>
                    </Text>
                </div>
            )}
        </div>
    );
}
