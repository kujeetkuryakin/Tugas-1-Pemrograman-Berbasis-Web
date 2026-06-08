Vue.component('ba-stock-table', {
  template: '#tpl-stock',

  props: {
    stok: {
      type: Array,
      required: true
    },
    upbjjList: {
      type: Array,
      required: true
    },
    kategoriList: {
      type: Array,
      required: true
    }
  },

  data() {
    return {

      localStok: JSON.parse(JSON.stringify(this.stok)),

      filters: {
        upbjj: '',
        kategori: '',
        sortBy: 'default',
        lowStockAlert: false
      },

      showAddModal: false,
      showEditModal: false,

      newBook: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: '',
        qty: '',
        safety: '',
        catatanHTML: ''
      },

      editBook: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ''
      },

      addErrors: {
        kode: '',
        judul: '',
        kategori: '',
        upbjj: '',
        lokasiRak: '',
        harga: '',
        qty: '',
        safety: ''
      },

      hoverIndex: null
    };
  },

  watch: {

    stok(newVal) {
      this.localStok = JSON.parse(JSON.stringify(newVal));
    },

    'filters.upbjj'(newVal) {
      if (!newVal) {
        this.filters.kategori = '';
      }
    }
  },

  computed: {

    filteredAndSortedStok() {
      let result = [...this.localStok];

      if (this.filters.upbjj) {
        result = result.filter(item => item.upbjj === this.filters.upbjj);
      }

      if (this.filters.upbjj && this.filters.kategori) {
        result = result.filter(item => item.kategori === this.filters.kategori);
      }

      if (this.filters.lowStockAlert) {
        result = result.filter(item => item.qty < item.safety || item.qty === 0);
      }

      if (this.filters.sortBy === 'judul') {
        result.sort((a, b) => a.judul.localeCompare(b.judul, 'id'));
      } else if (this.filters.sortBy === 'qty') {
        result.sort((a, b) => a.qty - b.qty);
      } else if (this.filters.sortBy === 'harga') {
        result.sort((a, b) => a.harga - b.harga);
      }

      return result;
    },

    totalItems() { return this.localStok.length; },
    amanCount() { return this.localStok.filter(s => s.qty >= s.safety).length; },
    menipisCount() { return this.localStok.filter(s => s.qty > 0 && s.qty < s.safety).length; },
    kosongCount() { return this.localStok.filter(s => s.qty === 0).length; }
  },

  methods: {

    formatNumber(value) {
      if (value === undefined || value === null) return '0';
      return Number(value).toLocaleString('id-ID');
    },

    persistAndEmit() {
      localStorage.setItem('ut_stok_data', JSON.stringify(this.localStok));
      this.$emit('stok-updated', [...this.localStok]);
    },

    resetFilters() {
      this.filters.upbjj = '';
      this.filters.kategori = '';
      this.filters.sortBy = 'default';
      this.filters.lowStockAlert = false;
    },

    openAddModal() {
      this.clearAddErrors();
      this.newBook = {
        kode: '', judul: '', kategori: '', upbjj: '',
        lokasiRak: '', harga: '', qty: '', safety: '', catatanHTML: ''
      };
      this.showAddModal = true;
    },

    closeAddModal() {
      this.showAddModal = false;
    },

    clearAddErrors() {
      Object.keys(this.addErrors).forEach(k => { this.addErrors[k] = ''; });
    },

    validateAddForm() {
      this.clearAddErrors();
      let valid = true;

      if (!this.newBook.kode.trim()) {
        this.addErrors.kode = 'Kode Mata Kuliah wajib diisi.';
        valid = false;
      } else if (this.localStok.some(s => s.kode.toUpperCase() === this.newBook.kode.trim().toUpperCase())) {
        this.addErrors.kode = 'Kode Mata Kuliah sudah terdaftar di sistem!';
        valid = false;
      }

      if (!this.newBook.judul.trim()) {
        this.addErrors.judul = 'Nama Mata Kuliah wajib diisi.';
        valid = false;
      }
      if (!this.newBook.kategori) {
        this.addErrors.kategori = 'Pilih kategori mata kuliah.';
        valid = false;
      }
      if (!this.newBook.upbjj) {
        this.addErrors.upbjj = 'Pilih UT-Daerah.';
        valid = false;
      }
      if (!this.newBook.lokasiRak.trim()) {
        this.addErrors.lokasiRak = 'Lokasi rak wajib diisi.';
        valid = false;
      }
      if (this.newBook.harga === '' || this.newBook.harga < 0) {
        this.addErrors.harga = 'Harga wajib diisi dan tidak boleh negatif.';
        valid = false;
      }
      if (this.newBook.qty === '' || this.newBook.qty < 0) {
        this.addErrors.qty = 'Jumlah stok wajib diisi dan tidak boleh negatif.';
        valid = false;
      }
      if (this.newBook.safety === '' || this.newBook.safety < 0) {
        this.addErrors.safety = 'Safety stock wajib diisi dan tidak boleh negatif.';
        valid = false;
      }

      return valid;
    },

    submitAddForm() {
      if (!this.validateAddForm()) return;

      const newObj = {
        kode: this.newBook.kode.trim().toUpperCase(),
        judul: this.newBook.judul.trim(),
        kategori: this.newBook.kategori,
        upbjj: this.newBook.upbjj,
        lokasiRak: this.newBook.lokasiRak.trim(),
        harga: parseInt(this.newBook.harga) || 0,
        qty: parseInt(this.newBook.qty) || 0,
        safety: parseInt(this.newBook.safety) || 0,
        catatanHTML: this.newBook.catatanHTML.trim()
      };

      this.localStok.push(newObj);
      this.persistAndEmit();
      this.closeAddModal();
    },

    openEditModal(item) {
      this.editBook = { ...item };
      this.showEditModal = true;
    },

    closeEditModal() {
      this.showEditModal = false;
    },

    submitEditForm() {
      if (!this.editBook.judul.trim() || !this.editBook.kategori || !this.editBook.upbjj) {
        return; 
      }

      const index = this.localStok.findIndex(s => s.kode === this.editBook.kode);
      if (index !== -1) {
        const updatedObj = {
          kode: this.editBook.kode,
          judul: this.editBook.judul.trim(),
          kategori: this.editBook.kategori,
          upbjj: this.editBook.upbjj,
          lokasiRak: this.editBook.lokasiRak.trim(),
          harga: parseInt(this.editBook.harga) || 0,
          qty: parseInt(this.editBook.qty) || 0,
          safety: parseInt(this.editBook.safety) || 0,
          catatanHTML: this.editBook.catatanHTML.trim()
        };

        this.localStok.splice(index, 1, updatedObj);
        this.persistAndEmit();
      }

      this.closeEditModal();
    },

    deleteItem(item) {
      const confirmed = window.confirm(
        `Konfirmasi Penghapusan\n\n` +
        `Apakah Anda yakin ingin menghapus data berikut?\n\n` +
        `Kode  : ${item.kode}\n` +
        `Judul : ${item.judul}\n\n` +
        `Tindakan ini tidak dapat dibatalkan.`
      );

      if (confirmed) {
        const index = this.localStok.findIndex(s => s.kode === item.kode);
        if (index > -1) {
          this.localStok.splice(index, 1);
          this.persistAndEmit();
        }
      }
    }
  }
});
