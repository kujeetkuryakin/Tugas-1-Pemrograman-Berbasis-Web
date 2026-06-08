Vue.component('app-modal', {
  template: '#tpl-modal',

  props: {
    show: {
      type: Boolean,
      default: false
    },
    maxWidth: {
      type: String,
      default: '640px'
    }
  }
});
