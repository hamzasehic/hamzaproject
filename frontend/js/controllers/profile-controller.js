const ProfileController = {
    load: function () {
        const user = Auth.getUser();
        $('#pf-membership').html('<span class="text-muted">Loading...</span>');

        AuthService.me(
            function (me) {
                $('#pf-name').val(me.full_name);
                $('#pf-email').val(me.email);
            },
            function (message) { toastr.error(message); }
        );

        UserMembershipService.getActive(
            user.id,
            function (m) {
                const left = Utils.daysUntil(m.end_date);
                $('#pf-membership').html(`
                    <div class="plan-price">${Utils.escape(m.membership_name)}</div>
                    <p class="mb-1"><span class="text-muted">Started:</span> ${Utils.escape(Utils.formatDate(m.start_date))}</p>
                    <p class="mb-1"><span class="text-muted">Expires:</span> ${Utils.escape(Utils.formatDate(m.end_date))} (${left} days left)</p>
                    <p class="mb-3"><span class="text-muted">Status:</span> <span class="badge text-bg-success">Active</span></p>`);
            },
            function () {
                $('#pf-membership').html(`
                    <p class="text-muted">You do not have an active membership.</p>
                    <a href="#memberships" class="btn btn-accent">Choose a plan</a>`);
            }
        );
    }
};

$(document).on('submit', '#profile-form', function (e) {
    e.preventDefault();
    const changingPassword = $('#pf-password').val() !== '';
    if (!Validation.validate($(this), [
        { field: '#pf-name', label: 'Full name', required: true, min: 2, max: 100 },
        { field: '#pf-password', label: 'New password', min: 8, max: 72 },
        { field: '#pf-confirm', label: 'Confirm password', required: changingPassword, sameAs: '#pf-password' }
    ])) return;
    const password = $('#pf-password').val();
    if (password && password !== $('#pf-confirm').val()) {
        toastr.error('Passwords do not match.');
        return;
    }
    const data = { full_name: $('#pf-name').val().trim() };
    if (password) {
        data.password = password;
        data.password_confirm = $('#pf-confirm').val();
    }
    const button = $(this).find('button[type=submit]').prop('disabled', true);

    AuthService.updateProfile(
        data,
        function (response) {
            if (response.token) {
                Auth.saveToken(response.token);    
                UI.refresh();
            }
            $('#pf-password, #pf-confirm').val('');
            toastr.success('Profile updated.');
            button.prop('disabled', false);
        },
        function (message) { toastr.error(message); button.prop('disabled', false); }
    );
});