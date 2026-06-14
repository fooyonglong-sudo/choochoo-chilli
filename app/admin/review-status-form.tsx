"use client";

import { useState } from "react";

const reviewStatuses = [
  { value: "pending", label: "Pending / hidden" },
  { value: "approved", label: "Approved / public" },
  { value: "hidden", label: "Hidden / removed" },
  { value: "delete", label: "Delete permanently" },
];

export function ReviewStatusForm({
  reviewId,
  currentStatus,
  customerName,
}: {
  reviewId: string;
  currentStatus: string;
  customerName: string;
}) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const isDelete = selectedStatus === "delete";

  return (
    <form action={`/api/admin/reviews/${reviewId}/status`} method="post" className="grid gap-3 sm:inline-grid">
      <input type="hidden" name="redirect_to" value="/admin?section=reviews" />
      <div className="flex flex-wrap items-center gap-3">
        <select
          name="status"
          value={selectedStatus}
          onChange={(event) => {
            setSelectedStatus(event.target.value);
            setDeleteConfirmed(false);
          }}
          className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
        >
          {reviewStatuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isDelete && !deleteConfirmed}
          className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          Save
        </button>
      </div>
      {isDelete ? (
        <label className="flex max-w-xl items-start gap-2 rounded-[1rem] bg-[#f8e8e3] px-4 py-3 text-xs font-semibold leading-5 text-primary">
          <input
            type="checkbox"
            checked={deleteConfirmed}
            onChange={(event) => setDeleteConfirmed(event.target.checked)}
            className="mt-0.5"
          />
          <span>Confirm permanent deletion of {customerName}&apos;s review. This only happens after Save.</span>
        </label>
      ) : null}
    </form>
  );
}
