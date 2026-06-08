Vue.component('order-form', {
  template: '#tpl-order',

  props: {
    paket: {
      type: Array,
      required: true
    },
    pengirimanList: {
      type: Array,
      required: true
    },
    stok: {
      type: Array,
      required: true
    },
    tracking: {
      type: Object,
      required: true
    }
  },

  data() {
    return {

      newDO: {
        nomor: '',
        nim: '',
        nama: '',
        ekspedisi: '',
        paketKode: '',
        tanggalKirim: '',
        total: 0
      },

      selectedPackageDetails: null,

      doErrors: {
        nim: '',
        nama: '',
        ekspedisi: '',
        paketKode: '',
        tanggalKirim: ''
      }
    };
  },

  computed: {

    formattedTotalHarga() {
      return 'Rp ' + Number(this.newDO.total).toLocaleString('id-ID');
    },

    formattedTanggalKirim() {
      if (!this.newDO.tanggalKirim) return '-';
      const d = new Date(this.newDO.tanggalKirim + 'T00:00:00');
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  },

  created() {
    this.generateDONumber();
    this.setDefaultDate();
  },

  methods: {

    formatNumber(value) {
      return Number(value || 0).toLocaleString('id-ID');
    },

    setDefaultDate() {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      this.newDO.tanggalKirim = `${yyyy}-${mm}-${dd}`;
    },

    generateDONumber() {
      const currentYear = new Date().getFullYear();
      const prefix = `DO${currentYear}-`;

      const keysThisYear = Object.keys(this.tracking)
        .filter(k => k.startsWith(prefix));

      let nextSeq = 1;
      if (keysThisYear.length > 0) {

        const sequences = keysThisYear.map(k => {
          const parts = k.split('-');
          return parseInt(parts[1]) || 0;
        });
        nextSeq = Math.max(...sequences) + 1;
      } else {

        const allKeys = Object.keys(this.tracking);
        if (allKeys.length > 0) {
          const allSeqs = allKeys.map(k => {
            const parts = k.split('-');
            return parseInt(parts[1]) || 0;
          });
          nextSeq = Math.max(...allSeqs) + 1;
        }
      }

      const paddedSeq = String(nextSeq).padStart(3, '0');
      this.newDO.nomor = `${prefix}${paddedSeq}`;
    },

    onPackageSelect() {
      if (!this.newDO.paketKode) {
        this.selectedPackageDetails = null;
        this.newDO.total = 0;
        return;
      }

      const pkg = this.paket.find(p => p.kode === this.newDO.paketKode);
      if (!pkg) return;

      this.newDO.total = pkg.harga;

      const items = pkg.isi.map(kode => {
        const found = this.stok.find(s => s.kode === kode);
        return {
          kode: kode,
          judul: found ? found.judul : '(Mata Kuliah Tidak Ditemukan)'
        };
      });

      let upbjjRegion = 'UT Pusat';
      if (pkg.isi.length > 0) {
        const firstMatch = this.stok.find(s => s.kode === pkg.isi[0]);
        if (firstMatch && firstMatch.upbjj) {
          upbjjRegion = firstMatch.upbjj;
        }
      }

      this.selectedPackageDetails = {
        kode: pkg.kode,
        nama: pkg.nama,
        harga: pkg.harga,
        items: items,
        upbjj: upbjjRegion
      };
    },

    validateDOForm() {
      let valid = true;
      Object.keys(this.doErrors).forEach(k => { this.doErrors[k] = ''; });

      if (!this.newDO.nim.trim()) {
        this.doErrors.nim = 'NIM wajib diisi.';
        valid = false;
      } else if (!/^\d+$/.test(this.newDO.nim.trim())) {
        this.doErrors.nim = 'NIM hanya boleh berisi angka.';
        valid = false;
      }

      if (!this.newDO.nama.trim()) {
        this.doErrors.nama = 'Nama mahasiswa wajib diisi.';
        valid = false;
      }

      if (!this.newDO.ekspedisi) {
        this.doErrors.ekspedisi = 'Pilih ekspedisi pengiriman.';
        valid = false;
      }

      if (!this.newDO.paketKode) {
        this.doErrors.paketKode = 'Pilih paket bahan ajar.';
        valid = false;
      }

      if (!this.newDO.tanggalKirim) {
        this.doErrors.tanggalKirim = 'Tanggal kirim wajib diisi.';
        valid = false;
      }

      return valid;
    },

    submitDOForm() {
      if (!this.validateDOForm()) return;

      const pkg = this.paket.find(p => p.kode === this.newDO.paketKode);
      const packageFullName = pkg
        ? `${pkg.kode} - ${pkg.nama}`
        : this.newDO.paketKode;

      const now = new Date();
      const dateStr = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0')
      ].join('-');
      const timeStr = [
        String(now.getHours()).padStart(2, '0'),
        String(now.getMinutes()).padStart(2, '0'),
        String(now.getSeconds()).padStart(2, '0')
      ].join(':');

      const doData = {
        nim: this.newDO.nim.trim(),
        nama: this.newDO.nama.trim(),
        statusPersen: 25,
        statusText: 'Diproses di Pusat',
        ekspedisi: this.newDO.ekspedisi,
        tanggalKirim: this.newDO.tanggalKirim,
        paket: packageFullName,
        total: this.newDO.total,
        perjalanan: [
          {
            waktu: `${dateStr} ${timeStr}`,
            keterangan: `Pesanan dibuat & diproses di pusat UPBJJ ${
              this.selectedPackageDetails ? this.selectedPackageDetails.upbjj : 'UT'
            }`
          }
        ]
      };

      const savedNomor = this.newDO.nomor;
      this.$emit('do-created', { nomor: savedNomor, data: doData });

      this.newDO.nim = '';
      this.newDO.nama = '';
      this.newDO.ekspedisi = '';
      this.newDO.paketKode = '';
      this.newDO.total = 0;
      this.selectedPackageDetails = null;
      Object.keys(this.doErrors).forEach(k => { this.doErrors[k] = ''; });

      this.$nextTick(() => {
        this.generateDONumber();
        this.setDefaultDate();
      });
    }
  }
});
