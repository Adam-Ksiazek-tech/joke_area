"use client";

import { useState } from "react";
import { InputNumber, Input } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { EditableCellProps } from "@/types/diax"

export function EditableCell<T, V>({
  value,
  record,
  dataIndex,
  onSave,
  type = "text",
}: EditableCellProps<T, V>) {
  const [editing, setEditing] = useState(false);
  const [localValue, setLocalValue] = useState<V>(value);

  const startEdit = () => {
    setLocalValue(value);
    setEditing(true);
  };

  const cancelEdit = () => {
    setLocalValue(value);
    setEditing(false);
  };

  const saveEdit = () => {
    onSave(record, localValue);
    setEditing(false);
  };

  if (!editing) {
    return (
      <div
        onClick={startEdit}
        className="cursor-pointer hover:bg-gray-100 px-2 py-1 rounded"
      >
        {String(value)}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {type === "number" ? (
        <InputNumber
          value={localValue as number}
          onChange={(v) => setLocalValue(v as V)}
          size="small"
        />
      ) : (
        <Input
          value={String(localValue)}
          onChange={(e) => setLocalValue(e.target.value as V)}
          size="small"
        />
      )}

      <CheckOutlined
        onClick={saveEdit}
        className="text-green-600 cursor-pointer"
      />
      <CloseOutlined
        onClick={cancelEdit}
        className="text-red-600 cursor-pointer"
      />
    </div>
  );
}
