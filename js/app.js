ApiService.loadData().then(function (data) {

  let initialStok = data.stok;
  try {
    const savedStok = localStorage.getItem('ut_stok_data');
    if (savedStok) {
      initialStok = JSON.parse(savedStok);
    }
  } catch (e) {
    console.warn('[app.js] Gagal memuat stok dari localStorage, gunakan data JSON.', e);
  }

  let initialTracking = data.tracking;
  try {
    const savedTracking = localStorage.getItem('ut_tracking_data');
    if (savedTracking) {
      initialTracking = JSON.parse(savedTracking);
    }
  } catch (e) {
    console.warn('[app.js] Gagal memuat tracking dari localStorage, gunakan data JSON.', e);
  }

  new Vue({
    el: '#app',

    data: {

      tab: 'dashboard',     

      upbjjList: data.upbjjList,
      kategoriList: data.kategoriList,
      pengirimanList: data.pengirimanList,
      paket: data.paket,

      stok: initialStok,
      tracking: initialTracking,

      systemTime: '',
      greeting: ''
    },

    created() {
      this.updateGreeting();
      this.updateTime();
      setInterval(this.updateTime, 1000);
    },

    computed: {

      statsStok() {
        const total = this.stok.length;
        const aman = this.stok.filter(s => s.qty >= s.safety).length;
        const kosong = this.stok.filter(s => s.qty === 0).length;
        const menipis = total - aman - kosong;
        return { total, aman, menipis, kosong };
      },
      totalDO() {
        return Object.keys(this.tracking).length;
      }
    },

    methods: {

      updateTime() {
        this.systemTime = new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit', minute: '2-digit', second: '2-digit'
        }) + ' WIB';
      },

      updateGreeting() {
        const h = new Date().getHours();
        if (h >= 5 && h < 11) this.greeting = 'Selamat Pagi';
        else if (h >= 11 && h < 15) this.greeting = 'Selamat Siang';
        else if (h >= 15 && h < 18) this.greeting = 'Selamat Sore';
        else this.greeting = 'Selamat Malam';
      },

      onStokUpdated(updatedStok) {
        this.stok = updatedStok;

      },

      onDoCreated(payload) {
        this.$set(this.tracking, payload.nomor, payload.data);
        localStorage.setItem('ut_tracking_data', JSON.stringify(this.tracking));
      },

      onProgressAdded(payload) {
        const doEntry = this.tracking[payload.doNumber];
        if (doEntry) {
          doEntry.perjalanan.push(payload.item);

          const steps = doEntry.perjalanan.length;
          if (steps >= 5) {
            doEntry.statusPersen = 100;
            doEntry.statusText = 'Terkirim';
          } else if (steps >= 3) {
            doEntry.statusPersen = 75;
            doEntry.statusText = 'Dalam Perjalanan';
          } else if (steps >= 2) {
            doEntry.statusPersen = 50;
            doEntry.statusText = 'Dalam Perjalanan';
          }

          this.$set(this.tracking[payload.doNumber], 'perjalanan', [...doEntry.perjalanan]);
          localStorage.setItem('ut_tracking_data', JSON.stringify(this.tracking));
        }
      }
    }
  });

});
