"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function idPengguna() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user?.id ?? null;
}

export async function ambilIdWishlist(): Promise<number[]> {
  const uid = await idPengguna();
  if (!uid) return [];

  const rows = await prisma.wishlist.findMany({
    where: { userId: uid },
    select: { productId: true },
  });
  return rows.map((r) => r.productId);
}

export async function ambilWishlist() {
  const uid = await idPengguna();
  if (!uid) return [];

  const rows = await prisma.wishlist.findMany({
    where: { userId: uid },
    include: {
      product: {
        include: {
          store: { select: { nama: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((r) => ({
    id: r.product.id,
    nama: r.product.nama,
    harga: r.product.harga,
    gambar: r.product.gambar,
    stok: r.product.stok,
    toko: r.product.store.nama,
    slug: r.product.store.slug,
  }));
}

export async function toggleWishlist(productId: number) {
  const uid = await idPengguna();
  if (!uid) return { error: "Masuk dulu untuk menyimpan produk.", tersimpan: false };

  const ada = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: uid, productId } },
    select: { id: true },
  });

  if (ada) {
    await prisma.wishlist.delete({ where: { id: ada.id } });
    return { error: null, tersimpan: false };
  }

  const produk = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!produk) return { error: "Produk tidak ditemukan.", tersimpan: false };

  await prisma.wishlist.create({
    data: { userId: uid, productId },
  });
  return { error: null, tersimpan: true };
}
