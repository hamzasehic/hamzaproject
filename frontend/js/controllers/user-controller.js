const UserController = {
    users: [],
    plans: {},       

    load: function () {
        $('#users-body').html('<tr><td colspan="6" class="text-muted">Loading users...</td></tr>');

        UserService.getAll(
            function (users) {
                UserController.users = users;
                UserMembershipService.getAll(
                    function (purchases) {
                        UserController.plans = {};
                        purchases.forEach(function (p) {
                            if (p.status === 'active' && p.end_date >= Utils.today()) {
                                UserController.plans[p.user_id] = p.membership_name;
                            }
                        });
                        UserController.render();
                    },
                    function () { UserController.plans = {}; UserController.render(); }
                );
            },
            function (message) {
                $('#users-body').html('<tr><td colspan="6" class="text-danger">' + Utils.escape(message) + '</td></tr>');
            }
        );
    },

    render: function () {
        const myId = Auth.getUser().id;
        let html = '';
        UserController.users.forEach(function (u) {
            const isMe = Number(u.id) === Number(myId);
            const plan = UserController.plans[u.id];
            html += `
                <tr>
                    <td>${Utils.escape(u.full_name)}${isMe ? ' <span class="text-muted small">(you)</span>' : ''}</td>
                    <td>${Utils.escape(u.email)}</td>
                    <td><span class="badge ${u.role === 'admin' ? 'text-bg-dark' : 'text-bg-primary'}">${Utils.escape(u.role)}</span></td>
                    <td>${plan ? Utils.escape(plan) : '<span class="text-muted">-</span>'}</td>
                    <td>${Utils.escape(Utils.formatDate(u.created_at))}</td>
                    <td class="text-end">
                        <button class="btn btn-outline-secondary btn-sm user-edit" data-id="${Number(u.id)}">Edit</button>
                        ${isMe ? '' : '<button class="btn btn-outline-danger btn-sm user-delete" data-id="' + Number(u.id) + '">Delete</button>'}
                    </td>
                </tr>`;
        });
        $('#users-body').html(html || '<tr><td colspan="6" class="text-muted">No users.</td></tr>');
    },

    findById: function (id) {
        return UserController.users.find(function (u) { return Number(u.id) === Number(id); });
    },

    openForm: function (user) {
        $('#userModalLabel').text(user ? 'Edit user' : 'Add user');
        $('#us-id').val(user ? user.id : '');
        $('#us-name').val(user ? user.full_name : '');
        $('#us-email').val(user ? user.email : '');
        $('#us-password').val('').attr('placeholder', user ? 'Leave empty to keep the current password' : 'At least 8 characters');
        $('#us-role').val(user ? user.role : 'member');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('userModal')).show();
    }
};

$(document).on('click', '#add-user-btn', function () { UserController.openForm(null); });
$(document).on('click', '.user-edit', function () { UserController.openForm(UserController.findById($(this).data('id'))); });

$(document).on('submit', '#user-form', function (e) {
    e.preventDefault();
    const isNew = !$('#us-id').val();
    if (!Validation.validate($(this), [
        { field: '#us-name', label: 'Full name', required: true, min: 2, max: 100 },
        { field: '#us-email', label: 'Email', required: true, email: true, max: 150 },
        { field: '#us-password', label: 'Password', required: isNew, min: 8, max: 72 }
    ])) return;
    const id = $('#us-id').val();
    const data = {
        full_name: $('#us-name').val().trim(),
        email: $('#us-email').val().trim(),
        role: $('#us-role').val()
    };
    const password = $('#us-password').val();
    if (password) {
        data.password = password;      
    }
    const button = $(this).find('button[type=submit]').prop('disabled', true);
    const onSuccess = function () {
        bootstrap.Modal.getInstance(document.getElementById('userModal')).hide();
        toastr.success(id ? 'User updated.' : 'User added.');
        button.prop('disabled', false);
        UserController.load();
    };
    const onError = function (message) { toastr.error(message); button.prop('disabled', false); };

    if (id) { UserService.update(id, data, onSuccess, onError); }
    else { UserService.create(data, onSuccess, onError); }
});

$(document).on('click', '.user-delete', function () {
    const user = UserController.findById($(this).data('id'));
    $('#delete-user-name').text(user.full_name);
    $('#confirm-delete-user').data('id', user.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteUserModal')).show();
});

$(document).on('click', '#confirm-delete-user', function () {
    UserService.remove(
        $(this).data('id'),
        function () {
            bootstrap.Modal.getInstance(document.getElementById('deleteUserModal')).hide();
            toastr.success('User deleted.');
            UserController.load();
        },
        function (message) {
            bootstrap.Modal.getInstance(document.getElementById('deleteUserModal')).hide();
            toastr.error(message);      
        }
    );
});