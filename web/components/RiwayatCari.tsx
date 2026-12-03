"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { Clock, Search, Tag, X } from "lucide-react";
import { KATEGORI } from "@/lib/kategori";

const KUNCI_STORAGE = "rizki-riwayat-cari";
const EVENT_RIWAYAT = "riwayat-cari-berubah";
const MAKS_RIWAYAT = 6;
const KOSONG: string[] = [];

let cacheMentah: string | null = null;
let cacheDaftar: string[] = KOSONG;

function bacaStorage(): string[] {
  if (typeof window === "undefined") return KOSONG;
  try {
    const mentah = localStorage.getItem(KUNCI_STORAGE);
    if (mentah === cacheMentah) return cacheDaftar;
    cacheMentah = mentah;
    const parsed = mentah ? JSON.parse(mentah) : [];
    cacheDaftar = Array.isArray(parsed)
      ? parsed.filter(
          (x): x is string => typeof x === "string" && x.trim().length > 0,
        )
      : KOSONG;
    return cacheDaftar;
  } catch {
    return KOSONG;
  }
}

function simpanStorage(daftar: string[]) {
  try {
    const json = JSON.stringify(daftar);
    cacheMentah = json;
    cacheDaftar = daftar;
    localStorage.setItem(KUNCI_STORAGE, json);
    window.dispatchEvent(new Event(EVENT_RIWAYAT));
  } catch {
    // abaikan jika storage penuh / diblokir
  }
}

function langganan(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT_RIWAYAT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT_RIWAYAT, cb);
  };
}

export default function RiwayatCari({
  kataAktif,
  tampilKategori = true,
}: {
  kataAktif?: string;
  tampilKategori?: boolean;
}) {
  const riwayat = useSyncExternalStore(langganan, bacaStorage, () => KOSONG);

  useEffect(() => {
    const bersih = kataAktif?.trim();
    if (!bersih) return;
    const lama = bacaStorage();
    if (lama[0]?.toLowerCase() === bersih.toLowerCase()) return;
    const baru = [
      bersih,
      ...lama.filter((x) => x.toLowerCase() !== bersih.toLowerCase()),
    ].slice(0, MAKS_RIWAYAT);
    simpanStorage(baru);
  }, [kataAktif]);

  function hapusSatu(kata: string) {
    simpanStorage(riwayat.filter((x) => x !== kata));
  }

  function hapusSemua() {
    simpanStorage([]);
  }

  const daftarTampil = kataAktif
    ? riwayat.filter((x) => x.toLowerCase() !== kataAktif.trim().toLowerCase())
    : riwayat;

  if (daftarTampil.length === 0 && !tampilKategori) return null;

  return (
    <div className="space-y-5">
      {daftarTampil.length > 0 && (
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Pencarian terakhir
            </h2>
            <button
              type="button"
              onClick={hapusSemua}
              className="text-xs font-semibold text-biru hover:underline"
            >
              Hapus semua
            </button>
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {daftarTampil.map((kata) => (
              <li
                key={kata}
                className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-white text-sm shadow-sm"
              >
                <Link
                  href={`/cari?q=${encodeURIComponent(kata)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 py-1 pr-2 pl-3.5 text-slate-700 transition-colors hover:text-biru"
                >
                  <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{kata}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => hapusSatu(kata)}
                  aria-label={`Hapus riwayat ${kata}`}
                  className="flex h-10 w-9 items-center justify-center text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tampilKategori && (
        <div>
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <Tag className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Jelajahi kategori
          </h2>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {KATEGORI.map((k) => (
              <li key={k.slug}>
                <Link
                  href={`/?kategori=${k.slug}#produk`}
                  className="inline-flex min-h-10 items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-biru hover:bg-blue-50 hover:text-biru-tua"
                >
                  {k.nama}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
