Vue.component('status-badge', {
  template: '#tpl-badge',

  props: {
    qty: {
      type: Number,
      required: true
    },
    safety: {
      type: Number,
      required: true
    }
  },

  computed: {

    badgeClass() {
      if (this.qty === 0) return 'badge-kosong';
      if (this.qty < this.safety) return 'badge-menipis';
      return 'badge-aman';
    },

    badgeIcon() {
      if (this.qty === 0) return '❌';
      if (this.qty < this.safety) return '⚠️';
      return '✅';
    },

    badgeLabel() {
      if (this.qty === 0) return 'Kosong';
      if (this.qty < this.safety) return 'Menipis';
      return 'Aman';
    }
  }
});
