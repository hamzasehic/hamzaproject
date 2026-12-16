
const ExerciseController = {
    optionsLoaded: false,

    /** 'lower_back' -> 'Lower back' */
    label: function (value) {
        const text = String(value).replace(/_/g, ' ');
        return text.charAt(0).toUpperCase() + text.slice(1);
    },

    load: function () {
        if (ExerciseController.optionsLoaded) return;

        ExerciseService.getOptions(
            function (options) {
                let muscles = '';
                options.muscles.forEach(function (m) {
                    muscles += '<option value="' + Utils.escape(m) + '">' + Utils.escape(ExerciseController.label(m)) + '</option>';
                });
                let levels = '<option value="">Any difficulty</option>';
                options.difficulties.forEach(function (d) {
                    levels += '<option value="' + Utils.escape(d) + '">' + Utils.escape(ExerciseController.label(d)) + '</option>';
                });
                $('#ex-muscle').html(muscles);
                $('#ex-difficulty').html(levels);
                ExerciseController.optionsLoaded = true;
            },
            function (message) {
                ExerciseController.showMessage('warning', message);
            }
        );
    },

    showMessage: function (type, text) {
        $('#ex-message').html('<div class="alert alert-' + type + '">' + Utils.escape(text) + '</div>');
    },

    render: function (exercises) {
        if (exercises.length === 0) {
            ExerciseController.showMessage('info', 'No exercises found. Try another muscle group or difficulty.');
            return;
        }
        let html = '';
        exercises.forEach(function (e) {
            html += `
                <div class="col-12 col-md-6 col-xl-4">
                    <div class="card h-100">
                        <div class="card-body">
                            <h5 class="card-title">${Utils.escape(e.name)}</h5>
                            <div class="mb-3">
                                <span class="badge badge-accent">${Utils.escape(ExerciseController.label(e.muscle))}</span>
                                <span class="badge text-bg-success">${Utils.escape(ExerciseController.label(e.difficulty))}</span>
                                <span class="badge text-bg-secondary">${Utils.escape(ExerciseController.label(e.type))}</span>
                                ${e.equipment ? '<span class="badge text-bg-light border">' + Utils.escape(ExerciseController.label(e.equipment)) + '</span>' : ''}
                            </div>
                            <details>
                                <summary class="text-muted small">Show instructions</summary>
                                <p class="text-muted small mt-2 mb-0">${Utils.escape(e.instructions)}</p>
                            </details>
                        </div>
                    </div>
                </div>`;
        });
        $('#ex-results').html(html);
    }
};

$(document).on('submit', '#exercise-form', function (e) {
    e.preventDefault();
    const button = $('#ex-search-btn').prop('disabled', true);
    $('#ex-message').empty();
    $('#ex-results').html('<div class="col-12 text-muted">Searching...</div>');

    ExerciseService.search(
        $('#ex-muscle').val(),
        $('#ex-difficulty').val(),
        function (exercises) {
            $('#ex-results').empty();
            ExerciseController.render(exercises);
            button.prop('disabled', false);
        },
        function (message) {
            $('#ex-results').empty();
            ExerciseController.showMessage('warning', message);   // e.g. the friendly 503 message
            button.prop('disabled', false);
        }
    );
});