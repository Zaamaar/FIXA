"use client";

import Link from "next/link";
import { useState } from "react";
import DeviceForm from "@/components/DeviceForm";
import { PhoneIcon } from "@/components/Gadgets";
import { PageHeader, btnPrimary, btnSecondary } from "@/components/ui";
import { USAGE_LABELS } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { DeviceProfile } from "@/lib/types";

export default function DevicesPage() {
  const [profiles, setProfiles] = useStore("profiles");
  const [editing, setEditing] = useState<DeviceProfile | "new" | null>(null);

  const save = (p: DeviceProfile) => {
    const exists = profiles.some((x) => x.id === p.id);
    setProfiles(exists ? profiles.map((x) => (x.id === p.id ? p : x)) : [...profiles, p]);
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="My devices"
        subtitle="Your device profile is how FIXA AI personalises every diagnosis. It's saved on this device for now."
      />
      <div className="mx-auto max-w-4xl px-4 py-10">
        {editing ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-semibold">{editing === "new" ? "Add a device" : `Edit ${editing.nickname}`}</h2>
            <DeviceForm initial={editing === "new" ? undefined : editing} onSave={save} onCancel={() => setEditing(null)} />
          </div>
        ) : (
          <>
            <div className="mb-6 flex justify-between">
              <p className="text-slate-600">{profiles.length} device{profiles.length === 1 ? "" : "s"}</p>
              <button className={btnPrimary} onClick={() => setEditing("new")}>+ Add a device</button>
            </div>
            {profiles.length === 0 && (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
                <PhoneIcon className="mx-auto mb-2 h-24 w-24 motion-safe:animate-float" />
                <p className="font-semibold text-slate-800">No devices yet</p>
                <p className="mt-1 text-sm text-slate-500">Add your phone so FIXA can give you advice that fits you.</p>
                <button className={`${btnPrimary} mt-4`} onClick={() => setEditing("new")}>Add your first device</button>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {profiles.map((p) => (
                <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="font-semibold text-slate-900">{p.nickname}</p>
                  <p className="text-sm text-slate-500">
                    {p.brand} {p.model} {p.storage && `· ${p.storage}`} {p.purchaseYear && `· ${p.purchaseYear}`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800">{USAGE_LABELS[p.usageType]}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">Age {p.ownerAgeRange}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">{p.techComfort}</span>
                    {p.batteryHealth && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">Battery {p.batteryHealth}%</span>}
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">{p.repairHistory.length} past repairs</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link href={`/chat?device=${p.id}`} className={btnPrimary}>Diagnose</Link>
                    <button className={btnSecondary} onClick={() => setEditing(p)}>Edit</button>
                    <button
                      className="ml-auto text-sm text-slate-500 hover:text-red-600"
                      onClick={() => setProfiles(profiles.filter((x) => x.id !== p.id))}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
