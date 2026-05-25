/**
 * stok-app.js
 * Logika Vue.js untuk Halaman Informasi Stok Bahan Ajar UT
 */

new Vue({
    el: '#app',
    data: {
        upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],

        // Main Stock State
        stok: [],

        // Filter and Sort Model
        filters: {
            upbjj: "",
            kategori: "",
            sortBy: "default",
            lowStockAlert: false
        },

        // Modal Display Controls
        showAddModal: false,
        showEditModal: false,

        // Add Form Data model
        newBook: {
            kode: "",
            judul: "",
            kategori: "",
            upbjj: "",
            lokasiRak: "",
            harga: "",
            qty: "",
            safety: "",
            catatanHTML: ""
        },

        // Edit Form Data model
        editBook: {
            kode: "",
            judul: "",
            kategori: "",
            upbjj: "",
            lokasiRak: "",
            harga: 0,
            qty: 0,
            safety: 0,
            catatanHTML: ""
        },

        // Validation Errors
        errors: {
            addKode: ""
        }
    },

    watch: {
        'filters.upbjj'(newVal) {
            if (!newVal) {
                this.filters.kategori = "";
            }
        },
        // Automatically persist changes to local storage whenever stok changes
        stok: {
            handler(newVal) {
                localStorage.setItem('ut_stok_data', JSON.stringify(newVal));
            },
            deep: true
        }
    },

    created() {
        this.initializeData();
    },

    computed: {
        filteredAndSortedStok() {
            let result = [...this.stok];

            // 1. Filter by UT-Daerah (upbjj)
            if (this.filters.upbjj) {
                result = result.filter(item => item.upbjj === this.filters.upbjj);
            }

            // 2. Dependent Filter: Kategori (only applied if upbjj is selected)
            if (this.filters.upbjj && this.filters.kategori) {
                result = result.filter(item => item.kategori === this.filters.kategori);
            }

            // 3. Filter by stock warnings: Qty < Safety Stock OR Qty == 0 (Re-order alert)
            if (this.filters.lowStockAlert) {
                result = result.filter(item => item.qty < item.safety || item.qty === 0);
            }

            // 4. Sort calculations
            if (this.filters.sortBy === "judul") {
                result.sort((a, b) => a.judul.localeCompare(b.judul));
            } else if (this.filters.sortBy === "qty") {
                result.sort((a, b) => a.qty - b.qty);
            } else if (this.filters.sortBy === "harga") {
                result.sort((a, b) => a.harga - b.harga);
            }

            return result;
        }
    },

    methods: {
        /**
         * Initialize state from localStorage or fallback to initial dummy data
         */
        initializeData() {
            const cached = localStorage.getItem('ut_stok_data');
            if (cached) {
                try {
                    this.stok = JSON.parse(cached);
                    return;
                } catch (e) {
                    console.error("Failed to parse cached stock data, resetting to dummy data...", e);
                }
            }

            // Fallback to template dummy data
            this.stok = [
                {
                    kode: "EKMA4116",
                    judul: "Pengantar Manajemen",
                    kategori: "MK Wajib",
                    upbjj: "Jakarta",
                    lokasiRak: "R1-A3",
                    harga: 65000,
                    qty: 28,
                    safety: 20,
                    catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
                },
                {
                    kode: "EKMA4115",
                    judul: "Pengantar Akuntansi",
                    kategori: "MK Wajib",
                    upbjj: "Jakarta",
                    lokasiRak: "R1-A4",
                    harga: 60000,
                    qty: 7,
                    safety: 15,
                    catatanHTML: "<strong>Cover baru</strong>"
                },
                {
                    kode: "BIOL4201",
                    judul: "Biologi Umum (Praktikum)",
                    kategori: "Praktikum",
                    upbjj: "Surabaya",
                    lokasiRak: "R3-B2",
                    harga: 80000,
                    qty: 12,
                    safety: 10,
                    catatanHTML: "Butuh <u>pendingin</u> untuk kit basah"
                },
                {
                    kode: "FISIP4001",
                    judul: "Dasar-Dasar Sosiologi",
                    kategori: "MK Pilihan",
                    upbjj: "Makassar",
                    lokasiRak: "R2-C1",
                    harga: 55000,
                    qty: 2,
                    safety: 8,
                    catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
                }
            ];

            // Save default dummy data
            localStorage.setItem('ut_stok_data', JSON.stringify(this.stok));
        },

        // Helper to format currency numbers
        formatNumber(value) {
            if (value === undefined || value === null) return "0";
            return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        },

        // Returns dynamic badge classes based on inventory status
        getStatusClass(item) {
            if (item.qty === 0) return 'badge-kosong';
            if (item.qty < item.safety) return 'badge-menipis';
            return 'badge-aman';
        },

        // Returns dynamic label and icon based on inventory status
        getStatusText(item) {
            if (item.qty === 0) return '❌ Kosong';
            if (item.qty < item.safety) return '⚠️ Menipis';
            return '✅ Aman';
        },

        // Reset all filters to their default states
        resetFilters() {
            this.filters.upbjj = "";
            this.filters.kategori = "";
            this.filters.sortBy = "default";
            this.filters.lowStockAlert = false;
        },

        // Open Modal Tambah
        openAddModal() {
            this.errors.addKode = "";
            this.newBook = {
                kode: "",
                judul: "",
                kategori: "",
                upbjj: "",
                lokasiRak: "",
                harga: "",
                qty: "",
                safety: "",
                catatanHTML: ""
            };
            this.showAddModal = true;
        },

        // Close Modal Tambah
        closeAddModal() {
            this.showAddModal = false;
        },

        // Validate and save the new book input
        submitAddForm() {
            this.errors.addKode = "";
            const exist = this.stok.some(item => item.kode.toUpperCase() === this.newBook.kode.toUpperCase());

            if (exist) {
                this.errors.addKode = "Kode Mata Kuliah sudah terdaftar di sistem!";
                return;
            }

            // Simple validation and coercion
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

            this.stok.push(newObj);
            this.closeAddModal();
        },

        // Open Modal Edit
        openEditModal(item) {
            // Create a deep copy of the selected book item to prevent modifying table rows before clicking Save
            this.editBook = { ...item };
            this.showEditModal = true;
        },

        // Close Modal Edit
        closeEditModal() {
            this.showEditModal = false;
        },

        // Save modifications to current stock list
        submitEditForm() {
            const index = this.stok.findIndex(item => item.kode === this.editBook.kode);
            if (index !== -1) {
                // Keep values sanitized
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

                // Trigger Vue's reactivity properly using splice
                this.stok.splice(index, 1, updatedObj);
            }
            this.closeEditModal();
        }
    }
});
