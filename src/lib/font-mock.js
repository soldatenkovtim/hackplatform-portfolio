// Mock для next/font/google при проблемах с DNS
module.exports = {
  Inter_Tight: function(options) {
    return {
      className: 'font-inter-tight',
      style: {
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      },
      variable: '--font-inter-tight',
    }
  },
  Inter: function(options) {
    return {
      className: 'font-inter',
      style: {
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      },
      variable: '--font-inter',
    }
  }
}
