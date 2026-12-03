"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart, MapPin, Package, ShoppingCart, Store, User } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SkeletonDashboard } from "@/components/SkeletonHalaman";
import { signOut, useSession } from "@/lib/auth-client";
import { tampilkanToast } from "@/lib/toast-event";
import { ambilProfil, simpanProfil } from "./actions";

type Profil = NonNullable<Awaited<ReturnType<typeof ambilProfil>>>;

const kolom =
  "h-12 w-full rounded-2xl border-[1.5px] border-slate-300 bg-white px-4 text-sm outline-none focus:border-biru focus:ring-4 focus:ring-biru/15";
const area =
  "w-full rounded-2xl border-[1.5px] border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-biru focus:ring-4 focus:ring-biru/15";

export default function ProfilPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [profil, setProfil] = useState<Profil | null | undefined>(undefined);
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) router.push("/sign-in");
  }, [isPending, session, router]);

  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) return;
    let batal = false;
    ambilProfil().then((data) => {
      if (!batal) setProfil(data);
    });
    return () => {
      batal = true;
    };
  }, [userId]);

  async function handleSimpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMenyimpan(true);
    const hasil = await simpanProfil(new FormData(e.currentTarget));
    setMenyimpan(false);

    if (hasil.error) {
      setError(hasil.error);
      tampilkanToast(hasil.error, "error");
      return;
    }

    setProfil(await ambilProfil());
    tampilkanToast("Profil berhasil disimpan.", "success");
  }

  if (isPending || profil === undefined) {
    return (
      <>
        <Header />
        <SkeletonDashboard />
        <Footer />
      </>
    );
  }

  if (!profil) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
          <p className="text-slate-600">Memuat profil...</p>
        </main>
        <Footer />
      </>
    );
  }

  const inisial = (Array.from(profil.nama.trim())[0] ?? "U").toUpperCase();
  const tanggalGabung = new Date(profil.bergabung).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6">
        {/* Kartu header profil */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-kartu">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="font-judul flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-biru text-2xl font-bold text-white"
              >
                {inisial}
              </span>
              <div>
                <h1 className="font-judul text-2xl font-bold sm:text-3xl">
                  {profil.nama}
                </h1>
                <p className="text-sm text-slate-600">{profil.email}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Bergabung sejak {tanggalGabung}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                signOut({ fetchOptions: { onSuccess: () => router.push("/") } })
              }
              className="min-h-11 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold transition-colors hover:bg-slate-50"
            >
              Keluar dari akun
            </button>
          </div>
        </section>

        {/* Pintasan cepat */}
        <section aria-label="Pintasan akun" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link
            href="/pesanan"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-kartu transition-shadow hover:shadow-kartu-naik"
          >
            <Package className="h-5 w-5 text-biru" aria-hidden="true" />
            <p className="font-judul mt-3 text-2xl font-extrabold tabular-nums">
              {profil.jumlahPesanan}
            </p>
            <p className="text-sm text-slate-600">Pesananku</p>
          </Link>

          <Link
            href="/wishlist"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-kartu transition-shadow hover:shadow-kartu-naik"
          >
            <Heart className="h-5 w-5 text-red-500" aria-hidden="true" />
            <p className="font-judul mt-3 text-2xl font-extrabold tabular-nums">
              {profil.jumlahWishlist}
            </p>
            <p className="text-sm text-slate-600">Wishlist</p>
          </Link>

          <Link
            href="/keranjang"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-kartu transition-shadow hover:shadow-kartu-naik"
          >
            <ShoppingCart className="h-5 w-5 text-biru" aria-hidden="true" />
            <p className="font-judul mt-3 text-base font-bold">Keranjang</p>
            <p className="mt-1 text-sm text-slate-600">Lihat belanjaan</p>
          </Link>

          <Link
            href="/dashboard"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-kartu transition-shadow hover:shadow-kartu-naik"
          >
            <Store className="h-5 w-5 text-biru" aria-hidden="true" />
            <p className="font-judul mt-3 line-clamp-1 text-base font-bold">
              {profil.toko ? profil.toko.nama : "Buka toko"}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {profil.toko ? "Kelola tokomu" : "Mulai berjualan"}
            </p>
          </Link>
        </section>

        {/* Form edit profil & alamat default */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-kartu">
          <h2 className="font-judul flex items-center gap-2 text-xl font-bold">
            <User className="h-5 w-5 text-biru" aria-hidden="true" />
            Pengaturan profil &amp; alamat
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Alamat pengiriman default akan otomatis terisi saat kamu checkout.
          </p>

          <form onSubmit={handleSimpan} className="mt-5 max-w-xl space-y-4">
            <div>
              <label htmlFor="profil-nama" className="mb-1 block text-sm font-bold">
                Nama lengkap
              </label>
              <input
                id="profil-nama"
                name="nama"
                type="text"
                required
                minLength={2}
                maxLength={80}
                defaultValue={profil.nama}
                className={kolom}
              />
            </div>

            <div>
              <label htmlFor="profil-alamat" className="mb-1 flex items-center gap-1.5 text-sm font-bold">
                <MapPin className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Alamat pengiriman default
              </label>
              <textarea
                id="profil-alamat"
                name="alamatDefault"
                rows={3}
                maxLength={500}
                defaultValue={profil.alamatDefault}
                placeholder="Contoh: Jl. Merdeka No. 12, RT 03/RW 02, Kel. Sukamaju, Kota Bandung 40123"
                className={area}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-semibold text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={menyimpan}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-biru px-6 text-sm font-semibold text-white shadow-md shadow-biru/20 transition-colors hover:bg-biru-tua disabled:opacity-60"
            >
              {menyimpan ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </form>
        </section>
      </main>
      <Footer />
    </>
  );
}
