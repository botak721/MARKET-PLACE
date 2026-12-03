"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import GridProduk from "@/components/GridProduk";
import { SkeletonKeranjang } from "@/components/SkeletonHalaman";
import { useSession } from "@/lib/auth-client";
import { EVENT_WISHLIST } from "@/lib/wishlist-event";
import { ambilWishlist } from "./actions";

type Item = Awaited<ReturnType<typeof ambilWishlist>>[number];

export default function WishlistPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [item, setItem] = useState<Item[] | undefined>(undefined);

  useEffect(() => {
    if (!isPending && !session?.user) router.push("/sign-in");
  }, [isPending, session, router]);

  const userId = session?.user?.id;
  useEffect(() => {
    if (!userId) return;
    let batal = false;
    const muat = () =>
      ambilWishlist().then((data) => {
        if (!batal) setItem(data);
      });
    muat();
    window.addEventListener(EVENT_WISHLIST, muat);
    return () => {
      batal = true;
      window.removeEventListener(EVENT_WISHLIST, muat);
    };
  }, [userId]);

  if (isPending || item === undefined) {
    return (
      <>
        <Header />
        <SkeletonKeranjang />
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end gap-3">
          <h1 className="font-judul text-3xl font-bold sm:text-4xl">
            Wishlist
          </h1>
          {item.length > 0 && (
            <span className="mb-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-biru-tua tabular-nums">
              {item.length} produk disimpan
            </span>
          )}
        </div>

        {item.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-kartu">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <Heart className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className="font-judul mt-5 text-xl font-bold">
              Belum ada produk yang disimpan
            </h2>
            <p className="mx-auto mt-2 max-w-md text-slate-600">
              Tekan ikon hati di kartu produk mana saja untuk menyimpannya di sini.
            </p>
            <Link
              href="/#produk"
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-biru px-6 font-semibold text-white transition-colors hover:bg-biru-tua"
            >
              Jelajahi produk
            </Link>
          </div>
        ) : (
          <div className="mt-6">
            <GridProduk>
              {item.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  nama={p.nama}
                  toko={p.toko}
                  slug={p.slug}
                  harga={p.harga}
                  gambar={p.gambar}
                  stok={p.stok}
                />
              ))}
            </GridProduk>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
