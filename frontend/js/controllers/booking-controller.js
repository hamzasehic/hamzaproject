const BookingController = {
    bookings: [],
    filter: 'all',

    load: function () {
        const admin = Auth.isAdmin();
        $('#bookings-subtitle').text(admin ? 'All reservations of all members.' : 'Your class reservations.');
        $('#bookings-body').html('<tr><td colspan="5" class="text-muted">Loading bookings...</td></tr>');

        const onSuccess = function (bookings) { BookingController.bookings = bookings; BookingController.render(); };
        const onError = function (message) {
            $('#bookings-body').html('<tr><td colspan="5" class="text-danger">' + Utils.escape(message) + '</td></tr>');
        };

        if (admin) { BookingService.getAll(onSuccess, onError); }
        else { BookingService.getByUser(Auth.getUser().id, onSuccess, onError); }
    },

    render: function () {
        const admin = Auth.isAdmin();
        $('#bookings-head').html('<tr>' + (admin ? '<th>Member</th>' : '') +
            '<th>Class</th><th>Date &amp; time</th><th class="text-center">Status</th><th class="text-end">Action</th></tr>');

        const labels = { booked: ['Booked', 'text-bg-primary'], completed: ['Completed', 'text-bg-success'], cancelled: ['Cancelled', 'text-bg-secondary'] };
        const rows = BookingController.bookings.filter(function (b) {
            return BookingController.filter === 'all' || b.status === BookingController.filter;
        });

        let html = '';
        rows.forEach(function (b) {
            const label = labels[b.status];
            const canCancel = b.status === 'booked' && !Utils.isPast(b.start_time);
            const action = canCancel
                ? '<button class="btn btn-outline-danger btn-sm booking-cancel" data-id="' + Number(b.id) + '">Cancel</button>'
                : '<span class="text-muted">-</span>';
            const trainer = b.trainer_name ? '<div class="text-muted small">' + Utils.escape(b.trainer_name) + '</div>' : '';

            html += `
                <tr>
                    ${admin ? '<td>' + Utils.escape(b.user_name) + '</td>' : ''}
                    <td>${Utils.escape(b.class_name)}${trainer}</td>
                    <td>${Utils.escape(Utils.formatDateTime(b.start_time))}</td>
                    <td class="text-center"><span class="badge ${label[1]}">${label[0]}</span></td>
                    <td class="text-end">${action}</td>
                </tr>`;
        });
        $('#bookings-body').html(html || '<tr><td colspan="5" class="text-muted">No bookings found.</td></tr>');
    },

    findById: function (id) {
        return BookingController.bookings.find(function (b) { return Number(b.id) === Number(id); });
    }
};

$(document).on('click', '.booking-filter', function (e) {
    e.preventDefault();
    $('.booking-filter').removeClass('active');
    $(this).addClass('active');
    BookingController.filter = $(this).data('filter');
    BookingController.render();
});

$(document).on('click', '.booking-cancel', function () {
    const b = BookingController.findById($(this).data('id'));
    $('#cancel-booking-name').text(b.class_name + ' (' + Utils.formatDateTime(b.start_time) + ')');
    $('#confirm-cancel-booking').data('id', b.id);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('cancelBookingModal')).show();
});

$(document).on('click', '#confirm-cancel-booking', function () {
    BookingService.cancel(
        $(this).data('id'),
        function () {
            bootstrap.Modal.getInstance(document.getElementById('cancelBookingModal')).hide();
            toastr.success('Booking cancelled.');
            BookingController.load();
        },
        function (message) {
            bootstrap.Modal.getInstance(document.getElementById('cancelBookingModal')).hide();
            toastr.error(message);
        }
    );
});