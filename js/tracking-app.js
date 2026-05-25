/**
 * tracking-app.js
 * Logika Vue.js untuk Halaman Tracking Delivery Order (DO) UT
 */

new Vue({
    el: '#app',
    data: {
        // Master lists for packages & textbooks (fallback if local storage is empty)
        paket: [
            { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116", "EKMA4115"], harga: 120000 },
            { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201", "FISIP4001"], harga: 140000 }
        ],

        // Master stock array to look up course names
        stok: [],

        // Main Tracking DO List (stored as object as in dummy template)
        tracking: {},

        // Form Model for New DO
        newDO: {
            nomor: "",
            nim: "",
            nama: "",
            ekspedisi: "",
            paketKode: "",
            tanggalKirim: "",
            total: 0
        },

        // Selected package details computed dynamic display
        selectedPackageDetails: null,

        // Search Model
        searchQuery: "",
        activeDONumber: "",
        searchResult: null,
        searchError: false
    },

    watch: {
        // Persist tracking database to local storage on any mutation
        tracking: {
            handler(newVal) {
                localStorage.setItem('ut_tracking_data', JSON.stringify(newVal));
            },
            deep: true
        }
    },

    created() {
        this.initializeData();
        this.generateDONumber();

        // Auto select the first DO from database to track on load so the user sees a beautiful view initially
        const firstDOKey = Object.keys(this.tracking)[0];
        if (firstDOKey) {
            this.quickSearch(firstDOKey);
        }
    },

    computed: {
        // Formatted display currency for total price in form
        formattedTotalHarga() {
            return "Rp " + this.formatNumber(this.newDO.total);
        }
    },

    methods: {
        /**
         * Initialize state from localStorage or fallback to standard dummy data
         */
        initializeData() {
            // Load textbooks from localStorage (created in stock page) to look up names
            const cachedStok = localStorage.getItem('ut_stok_data');
            if (cachedStok) {
                try {
                    this.stok = JSON.parse(cachedStok);
                } catch (e) {
                    console.error("Failed to parse cached stock data in tracking app", e);
                }
            } else {
                // Default stocks fallback
                this.stok = [
                    { kode: "EKMA4116", judul: "Pengantar Manajemen", upbjj: "Jakarta" },
                    { kode: "EKMA4115", judul: "Pengantar Akuntansi", upbjj: "Jakarta" },
                    { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", upbjj: "Surabaya" },
                    { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", upbjj: "Makassar" }
                ];
            }

            // Load tracking database
            const cachedTracking = localStorage.getItem('ut_tracking_data');
            if (cachedTracking) {
                try {
                    this.tracking = JSON.parse(cachedTracking);
                    return;
                } catch (e) {
                    console.error("Failed to parse cached tracking data, resetting to dummy...", e);
                }
            }

            // Initial dummy data as defined in dataBahanAjar.js template
            this.tracking = {
                "DO2025-001": {
                    nim: "123456789",
                    nama: "Rina Wulandari",
                    status: 60, // Maps from "Dalam Perjalanan"
                    statusText: "Dalam Perjalanan",
                    ekspedisi: "JNE Regular",
                    tanggalKirim: "2025-08-25",
                    paket: "PAKET-UT-001 - PAKET IPS Dasar",
                    total: 120000,
                    perjalanan: [
                        { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
                        { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
                        { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
                    ]
                }
            };

            // Save default tracking data
            localStorage.setItem('ut_tracking_data', JSON.stringify(this.tracking));
        },

        /**
         * Dynamic auto-generation of next sequence number for Delivery Order
         * Format: DO{CurrentYear}-{Sequence} e.g. DO2026-002
         */
        generateDONumber() {
            const currentYear = new Date().getFullYear();
            const prefix = `DO${currentYear}-`;

            // Find all keys starting with current prefix
            const matches = Object.keys(this.tracking).filter(key => key.startsWith(prefix));

            let nextSeq = 1;
            if (matches.length > 0) {
                // Parse sequence numbers
                const seqs = matches.map(key => {
                    const parts = key.split('-');
                    return parseInt(parts[1]) || 0;
                });
                nextSeq = Math.max(...seqs) + 1;
            } else {
                // Fallback scan any year key to start properly if years differ
                const allKeys = Object.keys(this.tracking);
                if (allKeys.length > 0) {
                    const allSeqs = allKeys.map(key => {
                        const parts = key.split('-');
                        if (parts.length > 1) {
                            return parseInt(parts[1]) || 0;
                        }
                        return 0;
                    });
                    nextSeq = Math.max(...allSeqs) + 1;
                }
            }

            // Pad sequence with leading zeros (e.g. 001, 002...)
            const paddedSeq = nextSeq.toString().padStart(3, '0');
            this.newDO.nomor = `${prefix}${paddedSeq}`;

            // Initialize default local date today (YYYY-MM-DD)
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');
            this.newDO.tanggalKirim = `${yyyy}-${mm}-${dd}`;
        },

        /**
         * Triggered when a package is selected in the new DO form.
         * Resolves book names from stock database and sets package total price.
         */
        onPackageSelect() {
            if (!this.newDO.paketKode) {
                this.selectedPackageDetails = null;
                this.newDO.total = 0;
                return;
            }

            const pkg = this.paket.find(p => p.kode === this.newDO.paketKode);
            if (pkg) {
                this.newDO.total = pkg.harga;

                // Look up course names inside package from stocks
                const items = pkg.isi.map(code => {
                    const match = this.stok.find(s => s.kode === code);
                    return {
                        kode: code,
                        judul: match ? match.judul : "Mata Kuliah Tidak Dikenal"
                    };
                });

                // Find UPBJJ region for display context
                let upbjjRegion = "Jakarta";
                if (pkg.isi.length > 0) {
                    const match = this.stok.find(s => s.kode === pkg.isi[0]);
                    if (match && match.upbjj) {
                        upbjjRegion = match.upbjj;
                    }
                }

                this.selectedPackageDetails = {
                    kode: pkg.kode,
                    nama: pkg.nama,
                    items: items,
                    upbjj: upbjjRegion
                };
            }
        },

        // Helper to format currency numbers
        formatNumber(value) {
            if (value === undefined || value === null) return "0";
            return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        },

        // Helper to display clean dates
        formatDate(dateStr) {
            if (!dateStr) return "-";
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
        },

        // Save the new Delivery Order to database
        submitDOForm() {
            const pkg = this.paket.find(p => p.kode === this.newDO.paketKode);
            const packageFullName = pkg ? `${pkg.kode} - ${pkg.nama}` : this.newDO.paketKode;

            // Prepare local time timestamp
            const now = new Date();
            const dateStr = now.getFullYear() + "-" +
                String(now.getMonth() + 1).padStart(2, '0') + "-" +
                String(now.getDate()).padStart(2, '0');
            const timeStr = String(now.getHours()).padStart(2, '0') + ":" +
                String(now.getMinutes()).padStart(2, '0') + ":" +
                String(now.getSeconds()).padStart(2, '0');

            // Setup new DO data structure
            const doData = {
                nim: this.newDO.nim.trim(),
                nama: this.newDO.nama.trim(),
                status: 25, // Initial percent: Diproses di Pusat
                statusText: "Diproses di Pusat",
                ekspedisi: this.newDO.ekspedisi,
                tanggalKirim: this.newDO.tanggalKirim,
                paket: packageFullName,
                total: this.newDO.total,
                perjalanan: [
                    {
                        waktu: `${dateStr} ${timeStr}`,
                        keterangan: `Pesanan dibuat & diproses di pusat UPBJJ ${this.selectedPackageDetails ? this.selectedPackageDetails.upbjj : 'UT'}`
                    }
                ]
            };

            // Reactively insert into tracking object
            this.$set(this.tracking, this.newDO.nomor, doData);

            // Set search queries to show this new DO instantly in the tracking panel
            const savedNo = this.newDO.nomor;

            // Reset Form and generate new DO number
            this.newDO.nim = "";
            this.newDO.nama = "";
            this.newDO.ekspedisi = "";
            this.newDO.paketKode = "";
            this.newDO.total = 0;
            this.selectedPackageDetails = null;

            this.generateDONumber();

            // Instantly track newly created DO
            this.quickSearch(savedNo);
        },

        // Track DO via search bar
        searchDO() {
            this.searchError = false;
            this.searchResult = null;
            this.activeDONumber = "";

            const query = this.searchQuery.trim();
            if (!query) return;

            // Search matches (case insensitive check)
            const matchedKey = Object.keys(this.tracking).find(
                key => key.toLowerCase() === query.toLowerCase()
            );

            if (matchedKey) {
                const rawDO = this.tracking[matchedKey];

                // Normalise status string to percentage if dummy is text
                let percent = 25;
                if (typeof rawDO.status === 'number') {
                    percent = rawDO.status;
                } else {
                    const statusStr = String(rawDO.status).toLowerCase();
                    if (statusStr.includes("perjalanan") || statusStr.includes("dikirim")) percent = 60;
                    else if (statusStr.includes("terkirim") || statusStr.includes("diterima")) percent = 100;
                }

                // Normalise date
                this.searchResult = {
                    ...rawDO,
                    status: percent
                };
                this.activeDONumber = matchedKey;
            } else {
                this.searchError = true;
            }
        },

        // Instant click trace from the DO tag list
        quickSearch(doNo) {
            this.searchQuery = doNo;
            this.searchDO();
        },

        // Return status badge class based on delivery progress percentage
        getStatusClass(statusPercent) {
            if (statusPercent >= 100) return 'badge-aman'; // Green
            if (statusPercent > 25) return 'badge-menipis'; // Orange (in transit)
            return 'badge-kosong'; // Red (processing)
        },

        // Render color styling for progress bar based on percentage
        getProgressBarBackground(statusPercent) {
            if (statusPercent >= 100) return 'var(--success)';
            return 'linear-gradient(90deg, var(--primary), var(--secondary))';
        }
    }
});
