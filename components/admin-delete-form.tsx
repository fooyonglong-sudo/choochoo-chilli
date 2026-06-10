"use client";

export function AdminDeleteForm({
  action,
  label = "Delete",
  redirectTo,
  confirmMessage,
}: {
  action: string;
  label?: string;
  redirectTo: string;
  confirmMessage: string;
}) {
  return (
    <form
      action={action}
      method="post"
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="redirect_to" value={redirectTo} />
      <button
        type="submit"
        className="rounded-full border border-[#c7503f]/30 bg-white px-5 py-3 text-sm font-semibold text-[#a63b2e] transition hover:bg-[#fff1ee]"
      >
        {label}
      </button>
    </form>
  );
}
