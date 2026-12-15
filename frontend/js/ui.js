const UI = {
    refresh: function () {
        const user = Auth.getUser();
        $('body').toggleClass('is-auth', user !== null).toggleClass('is-admin', Auth.isAdmin());
        $('#topbar-user').text(user ? user.full_name + ' (' + user.role + ')' : '');
    }
};