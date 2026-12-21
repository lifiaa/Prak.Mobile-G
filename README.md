# 🐾 PetCare

PetCare adalah aplikasi mobile berbasis **React Native + Expo** yang dirancang untuk membantu pengguna dalam mengelola data dan perawatan hewan peliharaan.

Project ini dikembangkan sebagai bagian dari **Praktikum Pemrograman Mobile** menggunakan TypeScript dan React Native. Pengembangan aplikasi dilakukan secara bertahap dari Modul 1 hingga modul berikutnya dengan penambahan fitur dan integrasi teknologi.

## 📱 Fitur Aplikasi

### 1. 🏠 Home / Dashboard
- Greeting pengguna.
- Ringkasan jumlah hewan peliharaan.
- Ringkasan perawatan.
- Jadwal perawatan terdekat.
- Daftar hewan peliharaan.

### 2. 🐶 Manajemen Hewan
- Menampilkan daftar hewan.
- Menampilkan informasi dasar hewan.
- Melihat detail hewan.
- Menambahkan data hewan.
- Mengisi nama, jenis, ras, dan umur hewan.
- Validasi input data.

### 3. 🎨 Reusable UI Components
- Custom Button.
- Custom Input.
- Penggunaan StyleSheet dan Inline Style.
- Komponen UI yang dapat digunakan kembali.

### 4. 🌙 Dark Mode
- Mengubah tampilan aplikasi menjadi Dark Mode.
- Menyimpan preferensi tema menggunakan AsyncStorage.
- Mempertahankan preferensi tema setelah aplikasi ditutup dan dibuka kembali.

### 5. 🔔 Reminder & Push Notification
- Membuat pengingat jadwal perawatan hewan.
- Mengatur waktu pengingat sebelum jadwal berlangsung.
- Menjadwalkan notifikasi lokal.
- Mengelola pembatalan notifikasi ketika jadwal diubah atau dihapus.
- Registrasi Expo Push Token.
- Menyimpan token perangkat ke Supabase.

### 6. 📷 Camera
- Mengakses kamera perangkat.
- Mengambil foto.
- Menyimpan hasil foto ke galeri perangkat menggunakan Expo Media Library.

### 7. ☁️ Supabase Integration
- Menghubungkan aplikasi dengan Supabase.
- Menyimpan data terkait aplikasi ke database.
- Mengelola data pengingat dan push token.

## 🛠️ Teknologi

Project ini menggunakan teknologi berikut:

- React Native
- Expo
- TypeScript
- Expo Router
- AsyncStorage
- Expo Notifications
- Expo Device
- Expo Constants
- Expo Media Library
- Supabase
- JavaScript / JSX Ecosystem
- Git & GitHub

## 📂 Struktur Project

Berikut gambaran struktur project PetCare:

```text
Prak.Mobile-G/
├── assets/
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── add-pet.tsx
│   │   ├── petCareAI.tsx
│   │   └── pets/
│   │       ├── _layout.tsx
│   │       ├── index.tsx
│   │       └── [id].tsx
│   ├── components/
│   ├── constants/
│   ├── context/
│   │   ├── PetContext.tsx
│   │   └── ThemeContext.tsx
│   ├── data/
│   ├── docs/
│   ├── hooks/
│   ├── services/
│   │   ├── notificationService.ts
│   │   └── scheduleService.ts
│   ├── types/
│   │   └── pet.ts
│   ├── utils/
│   └── styles.ts
├── supabase/
│   └── migrations/
│       └── 202612220001_add_offset_minutes_to_care_reminders.sql
├── package.json
├── package-lock.json
├── app.json
├── tsconfig.json
├── README.md
└── .gitignore
```


## ⚙️ Instalasi dan Persiapan

### 1. Clone Repository

```bash
git clone <URL_REPOSITORY>
```

Masuk ke direktori project:

```bash
cd Prak.Mobile-G
```

### 2. Install Dependencies

Jalankan perintah:

```bash
npm install
```

Pastikan package Expo yang dibutuhkan sudah tersedia. Jika belum, instal menggunakan:

```bash
npx expo install expo-notifications expo-device expo-constants expo-media-library
```

Jika menggunakan AsyncStorage:

```bash
npx expo install @react-native-async-storage/async-storage
```

Jika menggunakan Supabase:

```bash
npm install @supabase/supabase-js
```

Dependencies Tambahan — Modul 6

Untuk mendukung implementasi fitur Modul 6, PetCare juga menggunakan beberapa package berikut:

Push Notification & Local Notification
```bash
npx expo install expo-notifications expo-device expo-constants
```

Haptic Feedback
```bash
npx expo install expo-haptics
```

Secure Storage
```bash
npx expo install expo-secure-store
```

Camera & Media Library
```bash
npx expo install expo-camera expo-media-library expo-image-picker
```

Catatan: Package di atas digunakan untuk mendukung registrasi push token, pengelolaan notifikasi, haptic feedback, penyimpanan data sensitif, serta akses kamera dan galeri. Beberapa package mungkin sudah tercantum pada dependencies project.
Tidak perlu menginstal ulang package yang sudah tersedia di project.

### 3. Konfigurasi Environment

Pastikan konfigurasi Supabase sudah disesuaikan dengan project masing-masing.

Contoh file `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Sesuaikan nama variabel dengan yang digunakan pada file konfigurasi Supabase di project.

Jangan mengunggah file `.env` yang berisi kredensial pribadi ke repository publik.

### 4. Konfigurasi EAS Project ID

Pastikan aplikasi memiliki EAS Project ID yang sesuai pada konfigurasi Expo.

Contoh:

```json
{
  "expo": {
    "extra": {
      "eas": {
        "projectId": "YOUR_EAS_PROJECT_ID"
      }
    }
  }
}
```

Project ID digunakan dalam proses pengambilan Expo Push Token.

### 5. Menjalankan Aplikasi

Jalankan aplikasi menggunakan:

```bash
npx expo start -c
```

Kemudian buka aplikasi melalui perangkat atau emulator yang didukung.

Untuk pengujian push notification, gunakan perangkat fisik dan konfigurasi development build yang sesuai.

## 🗄️ Konfigurasi Database Supabase

Beberapa fitur PetCare menggunakan Supabase sebagai layanan backend dan database.

### 1. Penambahan Kolom offset_minutes

Kolom `offset_minutes` digunakan untuk menyimpan jarak waktu pengingat sebelum jadwal perawatan berlangsung.

Buka **Supabase Dashboard → SQL Editor**, kemudian jalankan:

```sql
ALTER TABLE public.care_reminders
ADD COLUMN IF NOT EXISTS offset_minutes INTEGER NOT NULL DEFAULT 0;

NOTIFY pgrst, 'reload schema';
```

Contoh nilai `offset_minutes`:

| Waktu Pengingat | Nilai |
|---|---:|
| 10 menit sebelumnya | 10 |
| 30 menit sebelumnya | 30 |
| 1 jam sebelumnya | 60 |
| 1 hari sebelumnya | 1440 |

### 2. UNIQUE Constraint pada push_tokens

Tabel `push_tokens` perlu memiliki UNIQUE constraint pada kombinasi `user_id` dan `expo_push_token` agar proses `upsert` dapat berjalan sesuai konfigurasi kode.

Jalankan SQL berikut jika constraint tersebut belum tersedia:

```sql
ALTER TABLE public.push_tokens
ADD CONSTRAINT push_tokens_user_id_expo_push_token_key
UNIQUE (user_id, expo_push_token);

NOTIFY pgrst, 'reload schema';
```

**Catatan:** Pastikan tidak terdapat data duplikat pada kombinasi kedua kolom sebelum menambahkan constraint.

## 🧩 Implementasi Custom & Pre-built Async Function

Pada aplikasi PetCare, penerapan Custom dan Pre-built Async Function diimplementasikan pada fitur Dark Mode menggunakan AsyncStorage.

### Firebase Configuration (Google Services)

PetCare juga menggunakan Firebase untuk mendukung konfigurasi layanan Push Notification pada platform Android melalui Firebase Cloud Messaging (FCM).

Integrasi ini merupakan bagian dari implementasi Modul 6.

File konfigurasi Firebase yang digunakan:
`google-services.json`

File tersebut diperoleh melalui Firebase Console setelah aplikasi Android didaftarkan pada project Firebase.

Langkah Konfigurasi
1. Membuat atau menggunakan project Firebase.
2. Mendaftarkan aplikasi Android menggunakan Android package name yang sesuai.
3. Mengunduh file "google-services.json" dari Firebase Console.
4. Meletakkan file tersebut pada direktori utama project.
5. Menghubungkan konfigurasi Google Services dengan konfigurasi Expo Android.

### Custom Async Function

- `loadTheme()`: Mengambil preferensi tema pengguna yang sebelumnya disimpan.
- `saveTheme()`: Menyimpan perubahan preferensi tema pengguna.

### Pre-built Async Function

- `AsyncStorage.getItem()`: Mengambil data preferensi tema dari penyimpanan lokal.
- `AsyncStorage.setItem()`: Menyimpan preferensi tema ke penyimpanan lokal.

### Hasil Pengujian

Pengujian dilakukan dengan mengaktifkan Dark Mode, kemudian menutup dan membuka kembali aplikasi PetCare.

Hasil pengujian menunjukkan bahwa preferensi Dark Mode tetap tersimpan dan diterapkan setelah aplikasi dibuka kembali.

**Kesimpulan:** Implementasi Custom dan Pre-built Async Function berhasil diterapkan pada fitur Dark Mode. AsyncStorage memungkinkan aplikasi menyimpan dan mengambil preferensi tema pengguna secara asynchronous.

## 🧪 Pengujian Fitur

Setelah instalasi dan konfigurasi selesai, lakukan pengujian berikut:

| No. | Fitur | Pengujian |
|---:|---|---|
| 1 | Dashboard | Memastikan ringkasan dan data hewan ditampilkan. |
| 2 | Manajemen Hewan | Menambahkan dan melihat detail hewan. |
| 3 | Dark Mode | Mengubah tema dan memeriksa persistensi setelah aplikasi dibuka kembali. |
| 4 | Reminder | Membuat jadwal dan menentukan waktu pengingat. |
| 5 | Local Notification | Memastikan notifikasi muncul sesuai jadwal. |
| 6 | Push Notification | Memastikan token berhasil diperoleh dan disimpan ke Supabase. |
| 7 | Camera | Mengambil foto menggunakan kamera perangkat. |
| 8 | Media Library | Memastikan foto berhasil disimpan ke galeri. |

## ⚠️ Catatan Pengembangan

- Pastikan seluruh dependencies telah terpasang sebelum menjalankan aplikasi.
- Pastikan konfigurasi Supabase dan EAS Project ID sudah benar.
- Jalankan SQL migration sebelum menguji fitur pengingat.
- Push notification perlu diuji menggunakan perangkat fisik.
- Pastikan izin kamera, galeri, dan notifikasi telah diberikan.
- Perubahan konfigurasi native dapat memerlukan development build baru.
- Pengujian setiap fitur perlu dilakukan sebelum membuat APK final.

## 👥 Pengembangan Project

PetCare dikembangkan sebagai project praktikum yang dilakukan secara bertahap. Setiap modul menjadi bagian dari proses pengembangan aplikasi dengan penambahan fitur, integrasi teknologi, dan penyempurnaan fungsionalitas.

Project ini menggunakan Git dan GitHub sebagai sarana version control serta kolaborasi selama proses pengembangan.

---

**🐾 PetCare — Making Pet Care Easier, One Paw at a Time.**
