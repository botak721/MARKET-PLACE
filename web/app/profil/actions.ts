"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function idPengguna() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user?.id ?? null;
}

export async function ambilProfil() {
  const uid = await idPengguna();
  if (!uid) return null;

  const user = await prisma.user.findUnique({
    where: { id: uid },
    select: {
      id: true,
      name: true,
      email: true,
      alamatDefault: true,
      createdAt: true,
      store: { select: { nama: true, slug: true } },
      _count: {
        select: {
          orders: true,
          wishlists: true,
        },
      },
    },
  });

  if (!user) return null;
  return {
    id: user.id,
    nama: user.name,
    email: user.email,
    alamatDefault: user.alamatDefault ?? "",
    bergabung: user.createdAt.toISOString(),
    toko: user.store,
    jumlahPesanan: user._count.orders,
    jumlahWishlist: user._count.wishlists,
  };
}

export async function ambilAlamatDefault(): Promise<string> {
  const uid = await idPengguna();
  if (!uid) return "";

  const user = await prisma.user.findUnique({
    where: { id: uid },
    select: { alamatDefault: true },
  });
  return user?.alamatDefault ?? "";
}

export async function simpanProfil(formData: FormData) {
  const uid = await idPengguna();
  if (!uid) return { error: "Masuk dulu untuk mengubah profil." };

  const nama = String(formData.get("nama") ?? "").trim();
  if (nama.length < 2) return { error: "Nama minimal 2 karakter." };
  if (nama.length > 80) return { error: "Nama maksimal 80 karakter." };

  const alamat = String(formData.get("alamatDefault") ?? "").trim();
  if (alamat.length > 0 && alamat.length < 10) {
    return { error: "Alamat pengiriman minimal 10 karakter (atau kosongkan)." };
  }
  if (alamat.length > 500) {
    return { error: "Alamat pengiriman maksimal 500 karakter." };
  }

  await prisma.user.update({
    where: { id: uid },
    data: {
      name: nama,
      alamatDefault: alamat || null,
      updatedAt: new Date(),
    },
  });

  return { error: null };
}
