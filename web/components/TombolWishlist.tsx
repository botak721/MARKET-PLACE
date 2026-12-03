"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { ambilIdWishlist, toggleWishlist } from "@/app/wishlist/actions";
import { EVENT_WISHLIST, kabarWishlist } from "@/lib/wishlist-event";
import { tampilkanToast } from "@/lib/toast-event";

// Cache sederhana di sisi client agar tidak fetch berulang per kartu produk
let cacheUserId: string | null = null;
let cacheIds: Set<number> | null = null;
let janjiFetch: Promise<Set<number>> | null = null;

function muatIds(userId: string): Promise<Set<number>> {
  if (cacheUserId === userId && cacheIds) return Promise.resolve(cacheIds);
  if (cacheUserId === userId && janjiFetch) return janjiFetch;

  cacheUserId = userId;
  janjiFetch = ambilIdWishlist().then((ids) => {
    cacheIds = new Set(ids);
    janjiFetch = null;
    return cacheIds;
  });
  return janjiFetch;
}

export default function TombolWishlist({
  productId,
  nama,
}: {
  productId: number;
  nama: string;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id ?? null;

  const [tersimpan, setTersimpan] = useState(false);
  const [proses, setProses] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let batal = false;

    const sinkron = () => {
      muatIds(userId).then((set) => {
        if (!batal) setTersimpan(set.has(productId));
      });
    };

    sinkron();
    window.addEventListener(EVENT_WISHLIST, sinkron);
    return () => {
      batal = true;
      window.removeEventListener(EVENT_WISHLIST, sinkron);
    };
  }, [userId, productId]);

  const tampilAktif = userId ? tersimpan : false;

  async function klik(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (proses) return;

    if (!userId) {
      router.push("/sign-in");
      return;
    }

    setProses(true);
    const hasil = await toggleWishlist(productId);
    setProses(false);

    if (hasil.error) {
      tampilkanToast(hasil.error, "error");
      return;
    }

    if (cacheIds) {
      if (hasil.tersimpan) cacheIds.add(productId);
      else cacheIds.delete(productId);
    }
    setTersimpan(hasil.tersimpan);
    kabarWishlist();
    tampilkanToast(
      hasil.tersimpan
        ? `${nama} disimpan ke wishlist.`
        : `${nama} dihapus dari wishlist.`,
      hasil.tersimpan ? "success" : "info",
    );
  }

  return (
    <button
      type="button"
      onClick={klik}
      disabled={proses}
      aria-pressed={tampilAktif}
      aria-label={
        tampilAktif
          ? `Hapus ${nama} dari wishlist`
          : `Simpan ${nama} ke wishlist`
      }
      className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition-all active:scale-95 ${
        tampilAktif
          ? "border-red-200 bg-white/95 text-red-500"
          : "border-slate-200/80 bg-white/90 text-slate-500 hover:text-red-500"
      }`}
    >
      <Heart
        className={`h-4 w-4 ${tampilAktif ? "fill-red-500" : ""}`}
        aria-hidden="true"
      />
    </button>
  );
}
