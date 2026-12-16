
const DashboardController = {
    call: function (fn) {
        const d = $.Deferred();
        fn(function (data) { d.resolve(data); }, function () { d.resolve(null); });   // one failing call does not break the page
        return d.promise();
    },

    load: function () {
        const user = Auth.getUser();
        const call = DashboardController.call;
        $('#dash-welcome').text('Welcome back, ' + user.full_name + '!');
        $('#dash-classes').html('<tr><td colspan="4" class="text-muted">Loading...</td></tr>');

        if (Auth.isAdmin()) {
            $.when(
                call(UserService.getAll),
                call(UserMembershipService.getAll),
                call(ClassService.getAll),
                call(BookingService.getAll)
            ).done(function (users, purchases, classes, bookings) {
                users = users || []; purchases = purchases || []; classes = classes || []; bookings = bookings || [];
                DashboardController.renderStats([
                    ['Members', users.filter(function (u) { return u.role === 'member'; }).length],
                    ['Active memberships', purchases.filter(function (p) { return p.status === 'active' && p.end_date >= Utils.today(); }).length],
                    ['Classes today', classes.filter(function (c) { return Utils.isToday(c.start_time); }).length],
                    ['Upcoming bookings', bookings.filter(function (b) { return b.status === 'booked' && !Utils.isPast(b.start_time); }).length]
                ]);
                DashboardController.renderClasses(classes);
            });
        } else {
            $.when(
                call(ClassService.getAll),
                call(function (ok, err) { BookingService.getByUser(user.id, ok, err); }),
                call(function (ok, err) { UserMembershipService.getActive(user.id, ok, err); })
            ).done(function (classes, bookings, membership) {
                classes = classes || []; bookings = bookings || [];
                DashboardController.renderStats([
                    ['Classes today', classes.filter(function (c) { return Utils.isToday(c.start_time); }).length],
                    ['My upcoming bookings', bookings.filter(function (b) { return b.status === 'booked' && !Utils.isPast(b.start_time); }).length],
                    ['Membership expires in', membership ? Utils.daysUntil(membership.end_date) + ' days' : 'No membership'],
                    ['Classes attended', bookings.filter(function (b) { return b.status === 'completed'; }).length]
                ]);
                DashboardController.renderClasses(classes);
            });
        }
    },

    renderStats: function (cards) {
        cards.forEach(function (card, i) {
            $('#dash-label-' + (i + 1)).text(card[0]);
            $('#dash-value-' + (i + 1)).text(card[1]);
        });
    },

    renderClasses: function (classes) {
        const upcoming = classes.filter(function (c) { return !Utils.isPast(c.start_time); }).slice(0, 5);
        let html = '';
        upcoming.forEach(function (c) {
            const left = Number(c.capacity) - Number(c.booked);
            html += `
                <tr>
                    <td>${Utils.escape(c.name)}</td>
                    <td>${Utils.escape(c.trainer_name)}</td>
                    <td>${Utils.escape(Utils.formatDateTime(c.start_time))}</td>
                    <td class="text-center">${left}</td>
                </tr>`;
        });
        $('#dash-classes').html(html || '<tr><td colspan="4" class="text-muted">No upcoming classes.</td></tr>');
    }
};