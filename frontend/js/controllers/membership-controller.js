const MembershipController = {
    plans: [],
    active: null,

    load: function () {
        $('#plans-list').html('<div class="col-12 text-muted">Loading plans...</div>');
        const user = Auth.getUser();

        MembershipService.getAll(
            function (plans) {
                MembershipController.plans = plans;
                // the user's current membership (404 = none, which is not an error here)
                UserMembershipService.getActive(
                    user.id,
                    function (active) { MembershipController.active = active; MembershipController.render(); },
                    function () { MembershipController.active = null; MembershipController.render(); }
                );
            },
            function (message) {
                $('#plans-list').html('<div class="col-12 text-danger">' + Utils.escape(message) + '</div>');
            }
        );
    },

    render: function () {
        const active = MembershipController.active;

        if (active) {
            $('#my-membership').html('You have an active membership: <strong>' + Utils.escape(active.membership_name)
                + '</strong>, valid until <strong>' + Utils.escape(Utils.formatDate(active.end_date)) + '</strong>.');
        } else {
            $('#my-membership').text('You do not have an active membership. Choose a plan below to be able to book classes.');
        }

        let html = '';
        MembershipController.plans.forEach(function (p) {
            const isMine = active && Number(active.membership_id) === Number(p.id);
            html += `
                <div class="col-12 col-md-6 col-xl-4">
                    <div class="card plan-card h-100 ${isMine ? 'plan-featured' : ''}">
                        <div class="card-body d-flex flex-column">
                            ${isMine ? '<span class="badge badge-accent mb-2 align-self-start">Your plan</span>' : ''}
                            <h5 class="card-title">${Utils.escape(p.name)}</h5>
                            <div class="plan-price">${Utils.money(p.price)} <span>/ ${Number(p.duration_days)} days</span></div>
                            <p class="text-muted">${Utils.escape(p.description)}</p>
                            <button class="btn ${isMine ? 'btn-outline-accent' : 'btn-accent'} mt-auto plan-buy"
                                    data-id="${Number(p.id)}" ${active ? 'disabled' : ''}>
                                ${isMine ? 'Current plan' : 'Choose plan'}
                            </button>
                            <div class="mt-2 admin-only">
                                <button class="btn btn-outline-secondary btn-sm plan-edit" data-id="${Number(p.id)}">Edit</button>
                                <button class="btn btn-outline-danger btn-sm plan-delete" data-id="${Number(p.id)}">Delete</button>
                            </div>
                        </div>
                    </div>
                </div>`;
        });
        $('#plans-list').html(html || '<div class="col-12 text-muted">There are no plans yet.</div>');
    },

    findById: function (id) {
        return MembershipController.plans.find(function (p) { return Number(p.id) === Number(id); });
    },

    openForm: function (plan) {
        $('#planModalLabel').text(plan ? 'Edit plan' : 'Add plan');
        $('#ms-id').val(plan ? plan.id : '');
        $('#ms-name').val(plan ? plan.name : '');
        $('#ms-price').val(plan ? plan.price : '');
        $('#ms-duration').val(plan ? plan.duration_days : '');
        $('#ms-description').val(plan && plan.description ? plan.description : '');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('planModal')).show();
    }
};

$(document).on('click', '#add-plan-btn', function () { MembershipController.openForm(null); });
$(document).on('click', '.plan-edit', function () { MembershipController.openForm(MembershipController.findById($(this).data('id'))); });

$(document).on('submit', '#plan-form', function (e) {
    e.preventDefault();
        if (!Validation.validate($(this), [
        { field: '#ms-name', label: 'Name', required: true, min: 2, max: 50 },
        { field: '#ms-price', label: 'Price', required: true, number: true, minValue: 0.01, maxValue: 10000 },
        { field: '#ms-duration', label: 'Duration', required: true, integer: true, minValue: 1, maxValue: 3650 },
        { field: '#ms-description', label: 'Description', max: 255 }
    ])) return;
    const id = $('#ms-id').val();
    const data = {
        name: $('#ms-name').val().trim(),
        price: $('#ms-price').val(),
        duration_days: $('#ms-duration').val(),
        description: $('#ms-description').val().trim()
    };
    const button = $(this).find('button[type=submit]').prop('disabled', true);
    const onSuccess = function () {
        bootstrap.Modal.getInstance(document.getElementById('planModal')).hide();
        toastr.success(id ? 'Plan updated.' : 'Plan added.');
        button.prop('disabled', false);
        MembershipController.load();
    };
    const onError = function (message) { toastr.error(message); button.prop('disabled', false); };

    if (id) { MembershipService.update(id, data, onSuccess, onError); }
    else { MembershipService.create(data, onSuccess, onError); }
});

$(document).on('click', '.plan-delete', function () {
    const plan = MembershipController.findById($(this).data('id'));
    $('#delete-plan-name').text(plan.name);
    $('#confirm-delete-plan').data('id', plan.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deletePlanModal')).show();
});

$(document).on('click', '#confirm-delete-plan', function () {
    MembershipService.remove(
        $(this).data('id'),
        function () {
            bootstrap.Modal.getInstance(document.getElementById('deletePlanModal')).hide();
            toastr.success('Plan deleted.');
            MembershipController.load();
        },
        function (message) {
            bootstrap.Modal.getInstance(document.getElementById('deletePlanModal')).hide();
            toastr.error(message);      
        }
    );
});

$(document).on('click', '.plan-buy', function () {
    const plan = MembershipController.findById($(this).data('id'));
    $('#buy-plan-name').text(plan.name);
    $('#buy-plan-price').text(Utils.money(plan.price));
    $('#confirm-buy-plan').data('id', plan.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('buyPlanModal')).show();
});

$(document).on('click', '#confirm-buy-plan', function () {
    UserMembershipService.buy(
        { user_id: Auth.getUser().id, membership_id: $(this).data('id') },
        function () {
            bootstrap.Modal.getInstance(document.getElementById('buyPlanModal')).hide();
            toastr.success('Membership purchased. Enjoy your training!');
            MembershipController.load();
        },
        function (message) {
            bootstrap.Modal.getInstance(document.getElementById('buyPlanModal')).hide();
            toastr.error(message);
        }
    );
});