const ApiService = (function () {

  let _cache = null;

  return {

    async loadData() {
      if (_cache) return Promise.resolve(_cache);

      try {
        const response = await fetch('./data/dataBahanAjar.json');
        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }
        _cache = await response.json();
        console.log('[ApiService] Data berhasil dimuat dari dataBahanAjar.json');
        return _cache;
      } catch (error) {
        console.warn(
          '[ApiService] Fetch gagal (kemungkinan protocol file://). ' +
          'Menggunakan data fallback.',
          error.message
        );
        _cache = this.getFallbackData();
        return _cache;
      }
    },

    clearCache() {
      _cache = null;
    },

    getFallbackData() {
      return {
        upbjjList: ['Jakarta', 'Surabaya', 'Makassar', 'Padang', 'Denpasar'],
        kategoriList: ['MK Wajib', 'MK Pilihan', 'Praktikum', 'Problem-Based'],
        pengirimanList: [
          { kode: 'JNE_REG', nama: 'JNE Regular (3-5 hari)' },
          { kode: 'JNE_EXP', nama: 'JNE Express (1-2 hari)' },
          { kode: 'SICEPAT', nama: 'SiCepat Express' },
          { kode: 'POS', nama: 'Pos Indonesia' }
        ],
        paket: [
          {
            kode: 'PAKET-UT-001',
            nama: 'PAKET IPS Dasar',
            isi: ['EKMA4116', 'EKMA4115'],
            harga: 120000
          },
          {
            kode: 'PAKET-UT-002',
            nama: 'PAKET IPA Dasar',
            isi: ['BIOL4201', 'FISIP4001'],
            harga: 140000
          },
          {
            kode: 'PAKET-UT-003',
            nama: 'PAKET Lengkap Semester 1',
            isi: ['EKMA4116', 'MKWU4101', 'SOSI4201'],
            harga: 175000
          }
        ],
        stok: [
          {
            kode: 'EKMA4116', judul: 'Pengantar Manajemen',
            kategori: 'MK Wajib', upbjj: 'Jakarta', lokasiRak: 'R1-A3',
            harga: 65000, qty: 28, safety: 20,
            catatanHTML: '<em>Edisi 2024, cetak ulang</em>'
          },
          {
            kode: 'EKMA4115', judul: 'Pengantar Akuntansi',
            kategori: 'MK Wajib', upbjj: 'Jakarta', lokasiRak: 'R1-A4',
            harga: 60000, qty: 7, safety: 15,
            catatanHTML: '<strong>Cover baru</strong>'
          },
          {
            kode: 'BIOL4201', judul: 'Biologi Umum (Praktikum)',
            kategori: 'Praktikum', upbjj: 'Surabaya', lokasiRak: 'R3-B2',
            harga: 80000, qty: 12, safety: 10,
            catatanHTML: 'Butuh <u>pendingin</u> untuk kit basah'
          },
          {
            kode: 'FISIP4001', judul: 'Dasar-Dasar Sosiologi',
            kategori: 'MK Pilihan', upbjj: 'Makassar', lokasiRak: 'R2-C1',
            harga: 55000, qty: 2, safety: 8,
            catatanHTML: 'Stok <i>menipis</i>, prioritaskan reorder'
          },
          {
            kode: 'MKWU4101', judul: 'Bahasa Indonesia',
            kategori: 'MK Wajib', upbjj: 'Padang', lokasiRak: 'R1-B1',
            harga: 45000, qty: 0, safety: 10,
            catatanHTML: 'Stok <strong>habis</strong>, segera reorder'
          },
          {
            kode: 'SOSI4201', judul: 'Metode Penelitian Sosial',
            kategori: 'MK Pilihan', upbjj: 'Denpasar', lokasiRak: 'R2-D2',
            harga: 70000, qty: 35, safety: 15,
            catatanHTML: 'Edisi revisi <em>2023</em>'
          }
        ],
        tracking: {
          'DO2025-001': {
            nim: '123456789',
            nama: 'Rina Wulandari',
            statusPersen: 60,
            statusText: 'Dalam Perjalanan',
            ekspedisi: 'JNE Regular (3-5 hari)',
            tanggalKirim: '2025-08-25',
            paket: 'PAKET-UT-001 - PAKET IPS Dasar',
            total: 120000,
            perjalanan: [
              { waktu: '2025-08-25 10:12:20', keterangan: 'Penerimaan di Loket: TANGSEL' },
              { waktu: '2025-08-25 14:07:56', keterangan: 'Tiba di Hub: JAKSEL' },
              { waktu: '2025-08-26 08:44:01', keterangan: 'Diteruskan ke Kantor Tujuan' }
            ]
          }
        }
      };
    }
  };
})();
