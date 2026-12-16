$(document).ready(function () {

    
    const app = $.spapp({
        templateDir: "./views/",
        defaultView: "dashboard",
        pageNotFound: "error_404"
    });
        
    app.route({ view: 'trainers', onReady: function () { TrainerController.load(); } });
    app.route({ view: 'memberships', onReady: function () { MembershipController.load(); } });
    app.route({ view: 'classes', onReady: function () { ClassController.load(); } });
    app.route({ view: 'bookings', onReady: function () { BookingController.load(); } });
     app.route({ view: 'exercises', onReady: function () { ExerciseController.load(); } });
    app.route({ view: 'users', onReady: function () { UserController.load(); } });
    app.route({ view: 'profile', onReady: function () { ProfileController.load(); } });
    app.route({ view: 'dashboard', onReady: function () { DashboardController.load(); } });
    toastr.options = { positionClass: 'toast-top-right', timeOut: 4000, closeButton: true };

    const PUBLIC_VIEWS = ['login', 'register', 'error_404'];   
    const ADMIN_VIEWS = ['users'];                              
    function onViewChange() {
        const view = location.hash.slice(1) || "dashboard";
                
        if (!Auth.isLoggedIn() && !PUBLIC_VIEWS.includes(view)) {
            window.location.hash = '#login';
            return;
        }
        
        if (ADMIN_VIEWS.includes(view) && !Auth.isAdmin()) {
            toastr.error('You do not have permission to open this page.');
            window.location.hash = '#dashboard';
            return;
        }
        const isAuthPage = (view === "login" || view === "register");
        $("body").toggleClass("auth-mode", isAuthPage)
        
        $("#main-nav .nav-link")
            .removeClass("active")
            .filter('[href="#' + view + '"]')
            .addClass("active");

        
        const title = $('#main-nav .nav-link[href="#' + view + '"]').text().trim();
        $("#page-title").text(title || "GymHub");

        const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById("main-nav"));
        if (offcanvas) {
            offcanvas.hide();
        }
        window.scrollTo(0, 0);
    }

    window.addEventListener("hashchange", onViewChange);
    onViewChange();
    UI.refresh();
    app.run();
});