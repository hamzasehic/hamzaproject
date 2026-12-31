
const TrainerController = {
    trainers: [],

    load: function () {
        $('#trainers-list').html('<div class="col-12 text-muted">Loading trainers...</div>');
        TrainerService.getAll(
            function (trainers) {
                TrainerController.trainers = trainers;
                TrainerController.render();
            },
            function (message) {
                $('#trainers-list').html('<div class="col-12 text-danger">' + Utils.escape(message) + '</div>');
            }
        );
    },

    render: function () {
        const trainers = TrainerController.trainers;
        if (trainers.length === 0) {
            $('#trainers-list').html('<div class="col-12 text-muted">There are no trainers yet.</div>');
            return;
        }

        let html = '';
        trainers.forEach(function (t) {
            const years = Number(t.experience_years);
            const bio = t.bio ? ' ' + Utils.escape(t.bio) : '';
            html += `
                <div class="col-12 col-md-6 col-xl-3">
                    <div class="card trainer-card h-100 text-center">
                        <div class="card-body d-flex flex-column align-items-center">
                            <div class="trainer-avatar">${Utils.escape(Utils.initials(t.full_name))}</div>
                            <h5 class="card-title mt-3 mb-1">${Utils.escape(t.full_name)}</h5>
                            <div class="trainer-role mb-2">${Utils.escape(t.specialty)}</div>
                            <p class="text-muted small">${years} year(s) of experience.${bio}</p>
                            <a href="#classes" class="btn btn-outline-accent btn-sm mt-auto">View classes</a>
                            <div class="mt-2 admin-only">
                                <button class="btn btn-outline-secondary btn-sm trainer-edit" data-id="${Number(t.id)}">Edit</button>
                                <button class="btn btn-outline-danger btn-sm trainer-delete" data-id="${Number(t.id)}">Delete</button>
                            </div>
                        </div>
                    </div>
                </div>`;
        });
        $('#trainers-list').html(html);
    },

    findById: function (id) {
        return TrainerController.trainers.find(function (t) { return Number(t.id) === Number(id); });
    },

    openForm: function (trainer) {
        $('#trainerModalLabel').text(trainer ? 'Edit trainer' : 'Add trainer');
        $('#tr-id').val(trainer ? trainer.id : '');
        $('#tr-name').val(trainer ? trainer.full_name : '');
        $('#tr-specialty').val(trainer ? trainer.specialty : '');
        $('#tr-experience').val(trainer ? trainer.experience_years : '');
        $('#tr-bio').val(trainer && trainer.bio ? trainer.bio : '');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('trainerModal')).show();
    }
};

$(document).on('click', '#add-trainer-btn', function () {
    TrainerController.openForm(null);
});

$(document).on('click', '.trainer-edit', function () {
    TrainerController.openForm(TrainerController.findById($(this).data('id')));
});

$(document).on('submit', '#trainer-form', function (e) {
    e.preventDefault();
        if (!Validation.validate($(this), [
        { field: '#tr-name', label: 'Full name', required: true, min: 2, max: 100 },
        { field: '#tr-specialty', label: 'Specialty', required: true, min: 2, max: 100 },
        { field: '#tr-experience', label: 'Years of experience', integer: true, minValue: 0, maxValue: 60 }
    ])) return;
    const id = $('#tr-id').val();
    const data = {
        full_name: $('#tr-name').val().trim(),
        specialty: $('#tr-specialty').val().trim(),
        experience_years: $('#tr-experience').val(),
        bio: $('#tr-bio').val().trim()
    };
    const button = $(this).find('button[type=submit]').prop('disabled', true);

    const onSuccess = function () {
        bootstrap.Modal.getInstance(document.getElementById('trainerModal')).hide();
        toastr.success(id ? 'Trainer updated.' : 'Trainer added.');
        button.prop('disabled', false);
        TrainerController.load();
    };
    const onError = function (message) {
        toastr.error(message);          
        button.prop('disabled', false);
    };

    if (id) {
        TrainerService.update(id, data, onSuccess, onError);
    } else {
        TrainerService.create(data, onSuccess, onError);
    }
});

$(document).on('click', '.trainer-delete', function () {
    const trainer = TrainerController.findById($(this).data('id'));
    $('#delete-trainer-name').text(trainer.full_name);
    $('#confirm-delete-trainer').data('id', trainer.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('deleteTrainerModal')).show();
});

$(document).on('click', '#confirm-delete-trainer', function () {
    TrainerService.remove(
        $(this).data('id'),
        function () {
            bootstrap.Modal.getInstance(document.getElementById('deleteTrainerModal')).hide();
            toastr.success('Trainer deleted.');
            TrainerController.load();
        },
        function (message) {
            bootstrap.Modal.getInstance(document.getElementById('deleteTrainerModal')).hide();
            toastr.error(message);    
        }
    );
});