import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DaftarProduk from "@/components/DaftarProduk";
import RiwayatCari from "@/components/RiwayatCari";
import { prisma } from "@/lib/prisma";
import { satu, type ParamMentah } from "@/lib/daftar-produk";
import SkeletonGrid from "@/components/SkeletonGrid";

export const metadata: Metadata = {
  title: "Cari produk",
  robots: { index: false },
};

async function Hasil({ searchParams }: { searchParams: Promise<ParamMentah> }) {
  const param = await searchParams;
  const kata = (satu(param.q) ?? "").trim();
  await connection();

  if (!kata) {
    return (
      <section className="mx-auto max-w-2xl space-y-8 px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-kartu sm:p-8">
          <h1 className="font-judul text-2xl font-bold sm:text-3xl">
            Cari produk atau toko
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ketik nama barang atau nama toko yang ingin kamu temukan.
          </p>
          <form action="/cari" role="search" className="mt-5">
            <div className="flex w-full items-center overflow-hidden rounded-full border border-slate-300 bg-slate-50 focus-within:border-biru focus-within:bg-white focus-within:ring-2 focus-within:ring-biru/20">
              <Search
                className="ml-4 h-5 w-5 shrink-0 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                required
                aria-label="Cari produk atau toko"
                placeholder="Misal: kopi, batik, kerajinan..."
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-tinta outline-none placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="m-1 min-h-10 rounded-full bg-biru px-6 text-sm font-semibold text-white transition-colors hover:bg-biru-tua"
              >
                Cari
              </button>
            </div>
          </form>
        </div>

        <RiwayatCari tampilKategori />
      </section>
    );
  }

  const jumlahCocok = await prisma.product.count({
    where: {
      OR: [
        { nama: { contains: kata, mode: "insensitive" } },
        { store: { nama: { contains: kata, mode: "insensitive" } } },
      ],
    },
  });

  return (
    <>
      <section className="px-4 pt-10 pb-2 sm:px-6">
        <h1 className="font-judul text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-bold">
          {`Hasil untuk "${kata}"`}
        </h1>
        <p className="mt-2 text-sm text-slate-600 tabular-nums">
          {jumlahCocok > 0
            ? `Ditemukan ${jumlahCocok} produk yang cocok.`
            : "Tidak ditemukan produk atau toko yang cocok dengan kata kunci tersebut."}
        </p>
        <div className="mt-4">
          <RiwayatCari kataAktif={kata} tampilKategori={jumlahCocok === 0} />
        </div>
      </section>
      <DaftarProduk dasar="/cari" param={param} kata={kata} />
    </>
  );
}

export default function CariPage({
  searchParams,
}: {
  searchParams: Promise<ParamMentah>;
}) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1200px]">
        <Suspense fallback={<SkeletonGrid />}>
          <Hasil searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}