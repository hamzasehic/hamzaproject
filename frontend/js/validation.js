/*
 * Client-side form validation: shows a message under every wrong field (Bootstrap is-invalid) and blocks the request.
 * It is only for a better user experience. The REAL validation is on the server (Validator.php), because a client can skip the frontend.
 *
 * rules: [{ field: '#tr-name', label: 'Full name', required: true, min: 2, max: 100 }, ...]
 * options: required, email, min/max (text length), integer, number, minValue/maxValue, sameAs ('#other-field'), future (date in the future)
 */
const Validation = {
    validate: function (form, rules) {
        Validation.clear(form);
        let valid = true;

        rules.forEach(function (rule) {
            const input = $(rule.field);
            const raw = input.val();
            const value = (raw === null || raw === undefined) ? '' : String(raw).trim();
            const error = Validation.check(value, rule);
            if (error) {
                Validation.show(input, error);
                valid = false;
            }
        });

        if (!valid) {
            form.find('.is-invalid').first().trigger('focus');
        }
        return valid;
    },

    check: function (value, rule) {
        const label = rule.label;
        if (value === '') {
            return rule.required ? label + ' is required.' : null;      // an empty optional field is fine
        }
        if (rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
        if (rule.min !== undefined && value.length < rule.min) return label + ' must have at least ' + rule.min + ' characters.';
        if (rule.max !== undefined && value.length > rule.max) return label + ' must have at most ' + rule.max + ' characters.';
        if (rule.integer && !/^-?\d+$/.test(value)) return label + ' must be a whole number.';
        if (rule.number && isNaN(Number(value))) return label + ' must be a number.';
        if (rule.minValue !== undefined && Number(value) < rule.minValue) return label + ' must be at least ' + rule.minValue + '.';
        if (rule.maxValue !== undefined && Number(value) > rule.maxValue) return label + ' must be at most ' + rule.maxValue + '.';
        if (rule.sameAs && value !== String($(rule.sameAs).val())) return 'Passwords do not match.';
        if (rule.future && new Date(value) <= new Date()) return label + ' must be in the future.';
        return null;
    },

    show: function (input, message) {
        input.addClass('is-invalid');
        // .text() instead of .html(): the message is never interpreted as HTML
        $('<div class="invalid-feedback"></div>').text(message).insertAfter(input);
    },

    clear: function (form) {
        form.find('.is-invalid').removeClass('is-invalid');
        form.find('.invalid-feedback').remove();
    }
};

// The error disappears as soon as the user starts correcting the field
$(document).on('input change', '.is-invalid', function () {
    $(this).removeClass('is-invalid').next('.invalid-feedback').remove();
});