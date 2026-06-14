"use client";

import { useState } from "react";

const orderStatuses = [
  { value: "new", label: "New" },
  { value: "prepared", label: "Prepared" },
  { value: "completed", label: "Completed / Delivered" },
  { value: "delete", label: "Delete permanently" },
];

export function OrderStatusForm({
  orderId,
  currentStatus,
  customerName,
  orderNumber,
  redirectTo,
}: {
  orderId: string;
  currentStatus: string;
  customerName: string;
  orderNumber: string;
  redirectTo: string;
}) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const isDelete = selectedStatus === "delete";

  return (
    <form action={`/api/admin/orders/${orderId}/status`} method="post" className="grid gap-2">
      <input type="hidden" name="redirect_to" value={redirectTo} />
      <div className="flex items-center gap-2">
        <select
          name="status"
          value={selectedStatus}
          onChange={(event) => {
            setSelectedStatus(event.target.value);
            setDeleteConfirmed(false);
          }}
          className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs outline-none"
        >
          {orderStatuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isDelete && !deleteConfirmed}
          className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          Save
        </button>
      </div>
      {isDelete ? (
        <label className="flex max-w-[220px] items-start gap-2 rounded-[0.75rem] bg-[#f8e8e3] px-3 py-2 text-[11px] font-semibold leading-4 text-primary">
          <input
            type="checkbox"
            checked={deleteConfirmed}
            onChange={(event) => setDeleteConfirmed(event.target.checked)}
            className="mt-0.5"
          />
          <span>
            Confirm permanent deletion of order {orderNumber || ""} from {customerName}. Happens only after Save.
          </span>
        </label>
      ) : null}
    </form>
  );
}
