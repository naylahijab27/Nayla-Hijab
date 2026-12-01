"use client";

import { useState, useEffect } from "react";
import { MapPin, Phone, User, CheckCircle2, ChevronDown, ChevronUp, Pencil } from "lucide-react";
import {
  getSavedAddress,
  saveAddress,
  clearAddress,
  UserAddress,
  ADDRESS_UPDATED_EVENT,
} from "@/lib/userAddress";

interface AddressInputProps {
  /** Callback dipanggil setiap alamat berubah */
  onChange?: (addr: UserAddress | null) => void;
  /** Tampil compact (collapsed by default jika sudah ada alamat) */
  compact?: boolean;
}

export default function AddressInput({ onChange, compact = false }: AddressInputProps) {
  const [saved, setSaved] = useState<UserAddress | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saved_ok, setSavedOk] = useState(false);
  const [isAccountLocked, setIsAccountLocked] = useState(false);

  // Load dari akun user (jika login) & fallback localStorage
  useEffect(() => {
    const addr = getSavedAddress();
    setSaved(addr);
    if (addr) {
      setName(addr.name || "");
      setPhone(addr.phone || "");
      setAddress(addr.address || "");
      onChange?.(addr);
    }

    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.isAuth && !data.isAdmin && (data.fullName || data.address)) {
          const accountAddr: UserAddress = {
            name: data.fullName || data.label || addr?.name || "",
            phone: data.phone || addr?.phone || "",
            address: data.address || addr?.address || "",
          };
          if (accountAddr.name && accountAddr.address) {
            saveAddress(accountAddr);
            setSaved(accountAddr);
            setName(accountAddr.name);
            setPhone(accountAddr.phone);
            setAddress(accountAddr.address);
            setIsEditing(false);
            setIsAccountLocked(true);
            onChange?.(accountAddr);
            return;
          }
        }
        if (!addr) {
          setIsEditing(true);
        }
      })
      .catch(() => {
        if (!addr) setIsEditing(true);
      });

    const handler = (e: any) => {
      setSaved(e.detail);
      onChange?.(e.detail);
    };
    window.addEventListener(ADDRESS_UPDATED_EVENT, handler);
    return () => window.removeEventListener(ADDRESS_UPDATED_EVENT, handler);
  }, []);

  const handleSave = () => {
    if (!name.trim() || !address.trim()) return;
    const addr: UserAddress = {
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    };
    saveAddress(addr);
    setSaved(addr);
    setIsEditing(false);
    setSavedOk(true);
    onChange?.(addr);
    setTimeout(() => setSavedOk(false), 2000);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setSavedOk(false);
  };

  const handleClear = () => {
    clearAddress();
    setSaved(null);
    setName("");
    setPhone("");
    setAddress("");
    setIsEditing(true);
    onChange?.(null);
  };

  return (
    <div className="rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-white overflow-hidden">
      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 px-4 py-3 select-none ${!isAccountLocked && saved ? "cursor-pointer" : ""}`}
        onClick={() => !isAccountLocked && saved && setIsEditing((v) => !v)}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
            <MapPin className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-black text-foreground leading-tight">
              Alamat Pengiriman
            </p>
            {saved && !isEditing && (
              <p className="text-[11px] text-foreground/50 font-medium leading-tight truncate">
                {saved.name} · {saved.address}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {saved && !isEditing && (
            <span className="whitespace-nowrap flex items-center gap-1 text-[10px] font-black text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="h-3 w-3 shrink-0" /> Tersimpan
            </span>
          )}
          {saved ? (
            isEditing ? (
              <ChevronUp className="h-4 w-4 text-foreground/40" />
            ) : (
              <ChevronDown className="h-4 w-4 text-foreground/40" />
            )
          ) : null}
        </div>
      </div>

      {/* Form */}
      {isEditing && (
        <div className="px-4 pb-4 space-y-3 border-t border-primary/10 pt-3">
          <div>
            <label className="text-[11px] font-black text-foreground/70 block mb-1">
              Nama Penerima <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-foreground/30" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="mis. Ibu Sari"
                className="w-full pl-9 border border-border rounded-xl px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black text-foreground/70 block mb-1">
              Nomor WhatsApp
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-foreground/30" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="mis. 08123456789"
                className="w-full pl-9 border border-border rounded-xl px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black text-foreground/70 block mb-1">
              Alamat Lengkap <span className="text-red-500">*</span>
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota…"
              rows={3}
              className="w-full border border-border rounded-xl px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={handleSave}
              disabled={!name.trim() || !address.trim()}
              className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-white py-2 rounded-xl text-xs font-black hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saved_ok ? (
                <><CheckCircle2 className="h-3.5 w-3.5" /> Tersimpan!</>
              ) : (
                <><CheckCircle2 className="h-3.5 w-3.5" /> Simpan Alamat</>
              )}
            </button>

            {saved && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-2 rounded-xl border border-border bg-white text-xs font-black text-foreground/60 hover:bg-secondary transition-all"
              >
                Batal
              </button>
            )}
          </div>

          {saved && (
            <button
              type="button"
              onClick={handleClear}
              className="text-[10px] font-bold text-red-400 hover:text-red-600 transition-colors"
            >
              Hapus alamat tersimpan
            </button>
          )}
        </div>
      )}

      {/* Tampilan ringkas jika sudah tersimpan & tidak editing */}
      {saved && !isEditing && (
        <div className="px-4 pb-3 space-y-1">
          <div className="flex items-start gap-1.5 text-xs text-foreground/70">
            <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">{saved.address}</span>
          </div>
          {saved.phone && (
            <div className="flex items-center gap-1.5 text-xs text-foreground/60">
              <Phone className="h-3 w-3 text-foreground/40 shrink-0" />
              <span>{saved.phone}</span>
            </div>
          )}
          {!isAccountLocked && (
            <button
              type="button"
              onClick={handleEdit}
              className="flex items-center gap-1 text-[10px] font-black text-primary hover:underline mt-1"
            >
              <Pencil className="h-3 w-3" /> Ubah alamat
            </button>
          )}
          <p className="text-[10px] text-foreground/50 leading-snug pt-1">
            Catatan: Untuk mengganti nama penerima, No. WA, atau alamat, silakan ubah di menu{" "}
            <a href="/protected" className="font-black text-primary hover:underline">
              Profil / Akun
            </a>.
          </p>
        </div>
      )}
    </div>
  );
}
