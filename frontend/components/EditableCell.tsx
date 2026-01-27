"use client";

import { useState } from "react";
import { InputNumber, Input } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";

interface EditableCellProps<T> {
  value: any;
  record: T;
  dataIndex: keyof T;
  onSave: (record: T, newValue: any) => void;
  type?: "number" | "text";
}

export function EditableCell<T>({
  value,
  record,
  dataIndex,
  onSave,
  type = "text",
}: EditableCellProps<T>) {
  const [editing, setEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value);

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
        {value}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {type === "number" ? (
        <InputNumber
          value={localValue}
          onChange={(v) => setLocalValue(v)}
          size="small"
        />
      ) : (
        <Input
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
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
