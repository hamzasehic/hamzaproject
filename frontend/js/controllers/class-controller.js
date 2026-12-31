const ClassController = {
    classes: [],
    trainers: [],

    load: function () {
        $('#classes-body').html('<tr><td colspan="5" class="text-muted">Loading classes...</td></tr>');

        TrainerService.getAll(function (trainers) {
            ClassController.trainers = trainers;
            ClassController.fillTrainerSelects();
            ClassService.getAll(
                function (classes) { ClassController.classes = classes; ClassController.render(); },
                function (message) {
                    $('#classes-body').html('<tr><td colspan="5" class="text-danger">' + Utils.escape(message) + '</td></tr>');
                }
            );
        });
    },

    fillTrainerSelects: function () {
        const selected = $('#class-trainer-filter').val() || '';
        let filter = '<option value="">All trainers</option>';
        let form = '';
        ClassController.trainers.forEach(function (t) {
            filter += '<option value="' + Number(t.id) + '">' + Utils.escape(t.full_name) + '</option>';
            form += '<option value="' + Number(t.id) + '">' + Utils.escape(t.full_name) + '</option>';
        });
        $('#class-trainer-filter').html(filter).val(selected);
        $('#cl-trainer').html(form);
    },

    render: function () {
        const text = $('#class-search').val().trim().toLowerCase();
        const trainerId = $('#class-trainer-filter').val();
        const upcomingOnly = $('#class-upcoming-only').is(':checked');

        const rows = ClassController.classes.filter(function (c) {
            return (!text || c.name.toLowerCase().includes(text))
                && (!trainerId || Number(c.trainer_id) === Number(trainerId))
                && (!upcomingOnly || !Utils.isPast(c.start_time));
        });

        let html = '';
        rows.forEach(function (c) {
            const left = Number(c.capacity) - Number(c.booked);
            const past = Utils.isPast(c.start_time);
            let spotsBadge = '<span class="badge text-bg-success">' + left + '</span>';
            if (left <= 0) spotsBadge = '<span class="badge text-bg-danger">0</span>';
            else if (left <= 3) spotsBadge = '<span class="badge text-bg-warning">' + left + '</span>';

            let action;
            if (past) action = '<span class="text-muted">Finished</span>';
            else if (left <= 0) action = '<button class="btn btn-secondary btn-sm" disabled>Full</button>';
            else action = '<button class="btn btn-accent btn-sm class-book" data-id="' + Number(c.id) + '">Book</button>';

            html += `
                <tr>
                    <td>${Utils.escape(c.name)}</td>
                    <td>${Utils.escape(c.trainer_name)}</td>
                    <td>${Utils.escape(Utils.formatDateTime(c.start_time))}</td>
                    <td class="text-center">${spotsBadge}</td>
                    <td class="text-end">
                        ${action}
                        <span class="admin-only">
                            <button class="btn btn-outline-secondary btn-sm class-edit" data-id="${Number(c.id)}">Edit</button>
                            <button class="btn btn-outline-danger btn-sm class-delete" data-id="${Number(c.id)}">Delete</button>
                        </span>
                    </td>
                </tr>`;
        });
                const emptyMessage = upcomingOnly
            ? 'No upcoming classes. Untick "Upcoming only" to see past classes.'
            : 'No classes found.';
        $('#classes-body').html(html || '<tr><td colspan="5" class="text-muted">' + emptyMessage + '</td></tr>');
    },

    findById: function (id) {
        return ClassController.classes.find(function (c) { return Number(c.id) === Number(id); });
    },

    openForm: function (c) {
        $('#classModalLabel').text(c ? 'Edit class' : 'Add class');
        $('#cl-id').val(c ? c.id : '');
        $('#cl-name').val(c ? c.name : '');
        $('#cl-trainer').val(c ? c.trainer_id : '');
        // '2026-12-15 08:00:00' <-> '2026-12-15T08:00' (the format of datetime-local)
        $('#cl-time').val(c ? c.start_time.replace(' ', 'T').slice(0, 16) : '');
        $('#cl-capacity').val(c ? c.capacity : '');
        $('#cl-description').val(c && c.description ? c.description : '');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('classModal')).show();
    }
};

$(document).on('input change', '#class-search, #class-trainer-filter, #class-upcoming-only', function () {
    ClassController.render();
});

$(document).on('click', '#add-class-btn', function () { ClassController.openForm(null); });
$(document).on('click', '.class-edit', function () { ClassController.openForm(ClassController.findById($(this).data('id'))); });

$(document).on('submit', '#class-form', function (e) {
    e.preventDefault();
    const isNew = !$('#cl-id').val();
    if (!Validation.validate($(this), [
        { field: '#cl-name', label: 'Class name', required: true, min: 2, max: 100 },
        { field: '#cl-trainer', label: 'Trainer', required: true },
        { field: '#cl-time', label: 'Date and time', required: true, future: isNew },
        { field: '#cl-capacity', label: 'Capacity', required: true, integer: true, minValue: 1, maxValue: 200 },
        { field: '#cl-description', label: 'Description', max: 255 }
    ])) return;
    const id = $('#cl-id').val();
    const time = $('#cl-time').val();                    
    const data = {
        trainer_id: $('#cl-trainer').val(),
        name: $('#cl-name').val().trim(),
        start_time: time ? time.replace('T', ' ') + ':00' : '',
        capacity: $('#cl-capacity').val(),
        description: $('#cl-description').val().trim()
    };
    const button = $(this).find('button[type=submit]').prop('disabled', true);
    const onSuccess = function () {
        bootstrap.Modal.getInstance(document.getElementById('classModal')).hide();
        toastr.success(id ? 'Class updated.' : 'Class added.');
        button.prop('disabled', false);
        ClassController.load();
    };
    const onError = function (message) { toastr.error(message); button.prop('disabled', false); };

    if (id) { ClassService.update(id, data, onSuccess, onError); }
    else { ClassService.create(data, onSuccess, onError); }
});

$(document).on('click', '.class-delete', function () {
    const c = ClassController.findById($(this).data('id'));
    $('#delete-class-name').text(c.name + ' (' + Utils.formatDateTime(c.start_time) + ')');
    $('#confirm-delete-class').data('id', c.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteClassModal')).show();
});

$(document).on('click', '#confirm-delete-class', function () {
    ClassService.remove(
        $(this).data('id'),
        function () {
            bootstrap.Modal.getInstance(document.getElementById('deleteClassModal')).hide();
            toastr.success('Class deleted.');
            ClassController.load();
        },
        function (message) {
            bootstrap.Modal.getInstance(document.getElementById('deleteClassModal')).hide();
            toastr.error(message);
        }
    );
});

$(document).on('click', '.class-book', function () {
    const button = $(this).prop('disabled', true);
    BookingService.create(
        { class_id: $(this).data('id'), user_id: Auth.getUser().id },
        function () {
            toastr.success('Class booked!');
            ClassController.load();
        },
        function (message) {
            toastr.error(message);         
            button.prop('disabled', false);
        }
    );
});