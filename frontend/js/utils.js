const Utils = {
    
    escape: function (value) {
        return $('<div>').text(value === null || value === undefined ? '' : value).html();
    },

    
    initials: function (name) {
        return String(name || '').trim().split(/\s+/).slice(0, 2)
            .map(function (word) { return word.charAt(0).toUpperCase(); }).join('');
    },

    formatDateTime: function (value) {
        if (!value) return '';
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const parts = String(value).split(' ');
        const d = parts[0].split('-');
        return Number(d[2]) + ' ' + months[Number(d[1]) - 1] + ' ' + d[0] + (parts[1] ? ', ' + parts[1].slice(0, 5) : '');
    },

    formatDate: function (value) {
        return Utils.formatDateTime(String(value).split(' ')[0]);
    },

    isPast: function (value) {
        return new Date(String(value).replace(' ', 'T')) <= new Date();
    },

    money: function (value) {
        return '$' + Number(value).toFixed(2);
    },
    today: function () {
        return new Date().toLocaleDateString('en-CA');
    },

    isToday: function (value) {
        return String(value).slice(0, 10) === Utils.today();
    },

    daysUntil: function (date) {
        const end = new Date(String(date).slice(0, 10) + 'T00:00:00');
        const start = new Date(Utils.today() + 'T00:00:00');
        return Math.round((end - start) / 86400000);
    }
};
