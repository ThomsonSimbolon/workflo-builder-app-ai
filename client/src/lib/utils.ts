import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Safely parses any error object/string into a clear, user-friendly Indonesian message for lay/gaptek users.
 */
export function parseErrorMessage(error: any, fallback = 'Terjadi kesalahan sistem. Silakan coba beberapa saat lagi.'): string {
  if (!error) return fallback;

  let rawMessage = '';

  if (typeof error === 'string') {
    rawMessage = error;
  } else if (typeof error.error === 'string') {
    rawMessage = error.error;
  } else if (error.error && typeof error.error.message === 'string') {
    rawMessage = error.error.message;
  } else if (typeof error.message === 'string') {
    rawMessage = error.message;
  } else if (typeof error.data?.message === 'string') {
    rawMessage = error.data.message;
  } else {
    try {
      rawMessage = typeof error === 'object' ? (error.message || JSON.stringify(error)) : String(error);
    } catch {
      rawMessage = fallback;
    }
  }

  // Prevent "[object Object]" or empty objects
  if (!rawMessage || rawMessage === '[object Object]' || rawMessage === '{}') {
    return fallback;
  }

  // User-Friendly Translation & Mapping for Lay/Gaptek Users
  const lower = rawMessage.toLowerCase();

  if (lower.includes('invalid credentials') || lower.includes('unauthorized') || lower.includes('invalid email or password')) {
    return 'Email atau kata sandi yang Anda masukkan salah. Silakan periksa kembali.';
  }
  if (lower.includes('already exists') || lower.includes('conflict')) {
    return 'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda atau gunakan email lain.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Terlalu banyak percobaan dalam waktu singkat. Demi keamanan, silakan tunggu 1-2 menit sebelum mencoba lagi.';
  }
  if (lower.includes('not found')) {
    return 'Data atau halaman yang Anda cari tidak ditemukan.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network error') || lower.includes('econnrefused')) {
    return 'Tidak dapat terhubung ke server. Pastikan koneksi internet Anda aktif dan server backend telah berjalan.';
  }
  if (lower.includes('token expired') || lower.includes('invalid token')) {
    return 'Sesi login Anda telah berakhir. Silakan masuk kembali ke akun Anda.';
  }
  if (lower.includes('passwords do not match')) {
    return 'Konfirmasi kata sandi tidak cocok dengan kata sandi yang Anda buat.';
  }
  if (lower.includes('email is required') || lower.includes('invalid email')) {
    return 'Format email yang dimasukkan tidak valid. Contoh: nama@domain.com';
  }

  return rawMessage;
}

