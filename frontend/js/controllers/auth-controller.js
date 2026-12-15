
$(document).on('submit', '#login-form', function (e) {
    e.preventDefault();
    const button = $(this).find('button[type=submit]').prop('disabled', true);

    AuthService.login(
        { email: $('#login-email').val().trim(), password: $('#login-password').val() },
        function (response) {
            Auth.saveToken(response.token);
            UI.refresh();
            toastr.success('Welcome, ' + response.user.full_name + '!');
            $('#login-form')[0].reset();
            window.location.hash = '#dashboard';
            button.prop('disabled', false);
        },
        function (message) {
            toastr.error(message);
            button.prop('disabled', false);
        }
    );
});

$(document).on('submit', '#register-form', function (e) {
    e.preventDefault();
    const password = $('#reg-password').val();
    if (password !== $('#reg-confirm').val()) {
        toastr.error('Passwords do not match.');
        return;
    }
    const button = $(this).find('button[type=submit]').prop('disabled', true);

    AuthService.register(
        { full_name: $('#reg-name').val().trim(), email: $('#reg-email').val().trim(), password: password, password_confirm: password },
        function (response) {
            Auth.saveToken(response.token);
            UI.refresh();
            toastr.success('Account created. Welcome, ' + response.user.full_name + '!');
            $('#register-form')[0].reset();
            window.location.hash = '#dashboard';
            button.prop('disabled', false);
        },
        function (message) {
            toastr.error(message);
            button.prop('disabled', false);
        }
    );
});

$(document).on('click', '#logout-link', function (e) {
    e.preventDefault();
    Auth.logout();
});