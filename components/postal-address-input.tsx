"use client";

import { useState, useEffect, useRef } from "react";

type PostalAddressInputProps = {
  onAddressChange: (address: string) => void;
  required?: boolean;
};

function titleCase(str: string) {
  return str
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function PostalAddressInput({ onAddressChange, required }: PostalAddressInputProps) {
  const [postalCode, setPostalCode] = useState("");
  const [block, setBlock] = useState("");
  const [unitNumber, setUnitNumber] = useState("");
  const [street, setStreet] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [looked, setLooked] = useState(false);
  const [retrigger, setRetrigger] = useState(0);

  const onAddressChangeRef = useRef(onAddressChange);
  onAddressChangeRef.current = onAddressChange;

  useEffect(() => {
    if (!street && !block) {
      onAddressChangeRef.current("");
      return;
    }
    const parts = [
      block ? `Blk ${block}` : "",
      street,
      unitNumber,
      postalCode ? `Singapore ${postalCode}` : "",
    ].filter(Boolean);
    onAddressChangeRef.current(parts.join(" "));
  }, [block, street, unitNumber, postalCode]);

  useEffect(() => {
    const clean = postalCode.replace(/\D/g, "");
    if (clean.length !== 6) {
      if (clean.length < 6 && looked) {
        setStreet("");
        setBlock("");
        setLooked(false);
        setError("");
      }
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");

    fetch(
      `https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${clean}&returnGeom=N&getAddrDetails=Y&pageNum=1`,
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.found > 0 && data.results?.[0]) {
          const r = data.results[0];
          setBlock(r.BLK_NO === "NIL" ? "" : r.BLK_NO);
          setStreet(titleCase(r.ROAD_NAME as string));
          setLooked(true);
        } else {
          setError("Postal code not found. Please fill in your street below manually.");
          setLooked(true);
          setStreet("");
          setBlock("");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setError("Could not look up postal code. Please fill in your address below manually.");
        setLooked(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [postalCode, retrigger]);

  return (
    <div className="grid gap-3">
      <div className="flex gap-3">
        <div className="relative flex-1">
          <input
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder={required ? "6-digit postal code *" : "6-digit postal code"}
            type="text"
            inputMode="numeric"
            maxLength={6}
            className="min-h-14 w-full rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setRetrigger((r) => r + 1)}
          disabled={postalCode.length !== 6 || loading}
          className="min-h-14 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Searching…" : "Look up"}
        </button>
      </div>

      {error ? <p className="text-sm text-[#c0392b]">{error}</p> : null}

      {looked && street ? (
        <div className="rounded-[1.25rem] bg-white/70 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary">Found address</p>
          <p className="mt-1 font-semibold text-primary">
            {block ? `Blk ${block} ` : ""}
            {street}, Singapore {postalCode}
          </p>
        </div>
      ) : null}

      {looked ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
              Block{" "}
              <span className="font-normal normal-case tracking-normal text-surface-muted">(optional)</span>
            </p>
            <input
              value={block}
              onChange={(e) => setBlock(e.target.value)}
              placeholder="e.g. 133"
              className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
              Unit number{" "}
              <span className="font-normal normal-case tracking-normal text-surface-muted">(optional)</span>
            </p>
            <input
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              placeholder="e.g. #03-42"
              className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
