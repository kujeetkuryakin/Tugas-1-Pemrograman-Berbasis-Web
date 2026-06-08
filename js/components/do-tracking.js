Vue.component('do-tracking', {
  template: '#tpl-tracking',

  props: {
    tracking: {
      type: Object,
      required: true
    }
  },

  data() {
    return {

      searchQuery: '',

      activeDONumber: '',

      searchResult: null,

      searchError: false,

      progressForm: {
        keterangan: ''
      },

      progressError: ''
    };
  },

  watch: {

    tracking: {
      handler(newVal) {
        if (this.activeDONumber && newVal[this.activeDONumber]) {
          this.searchResult = { ...newVal[this.activeDONumber] };
        }
      },
      deep: true
    }
  },

  created() {

    const firstKey = Object.keys(this.tracking)[0];
    if (firstKey) {
      this.quickSearch(firstKey);
    }
  },

  methods: {

    formatNumber(value) {
      return Number(value || 0).toLocaleString('id-ID');
    },

    formatDate(dateStr) {
      if (!dateStr) return '-';
      const d = new Date(dateStr + 'T00:00:00');
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric'
      });
    },

    getStatusClass(persen) {
      if (persen >= 100) return 'badge-aman';
      if (persen > 25) return 'badge-menipis';
      return 'badge-kosong';
    },

    getProgressBarBg(persen) {
      if (persen >= 100) return 'var(--success)';
      return 'linear-gradient(90deg, var(--primary), var(--secondary))';
    },

    searchDO() {
      this.searchError = false;
      this.searchResult = null;
      this.activeDONumber = '';
      this.progressError = '';

      const query = this.searchQuery.trim();
      if (!query) return;

      let matchedKey = Object.keys(this.tracking).find(
        k => k.toLowerCase() === query.toLowerCase()
      );

      if (!matchedKey) {
        matchedKey = Object.keys(this.tracking).find(
          k => this.tracking[k].nim === query
        );
      }

      if (matchedKey) {
        this.activeDONumber = matchedKey;
        this.searchResult = { ...this.tracking[matchedKey] };
      } else {
        this.searchError = true;
      }
    },

    clearSearch() {
      this.searchQuery = '';
      this.searchResult = null;
      this.activeDONumber = '';
      this.searchError = false;
      this.progressError = '';
      this.progressForm.keterangan = '';
    },

    quickSearch(doNumber) {
      this.searchQuery = doNumber;
      this.searchDO();
    },

    submitProgress() {
      this.progressError = '';

      if (!this.activeDONumber) {
        this.progressError = 'Pilih DO terlebih dahulu sebelum menambahkan status.';
        return;
      }

      if (!this.progressForm.keterangan.trim()) {
        this.progressError = 'Keterangan status wajib diisi.';
        return;
      }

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

      const progressItem = {
        waktu: `${dateStr} ${timeStr}`,
        keterangan: this.progressForm.keterangan.trim()
      };

      this.$emit('progress-added', {
        doNumber: this.activeDONumber,
        item: progressItem
      });

      if (this.searchResult && this.searchResult.perjalanan) {
        this.searchResult.perjalanan.push(progressItem);
      }

      this.progressForm.keterangan = '';
    }
  }
});
