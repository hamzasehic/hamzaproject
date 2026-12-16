<?php
Flight::route('GET /bookings', function () {
    Flight::json(Flight::booking_service()->getAll());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /bookings/@id:[0-9]+', function ($id) {
    $booking = Flight::booking_service()->getById($id);          // 404 if missing
    Access::require_self_or_admin($booking['user_id']);
    Flight::json($booking);
});

Flight::route('POST /bookings', function () {
    $data = Flight::request()->data->getData();
    if (!Access::is_admin() && is_array($data)) {
        $data['user_id'] = Access::user()['id'];                 // a member can only book for himself
    }
    Flight::json(Flight::booking_service()->add($data), 201);
});

Flight::route('PUT /bookings/@id:[0-9]+', function ($id) {
    Flight::json(Flight::booking_service()->update($id, Flight::request()->data->getData()));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('POST /bookings/@id:[0-9]+/cancel', function ($id) {
    $booking = Flight::booking_service()->getById($id);
    Access::require_self_or_admin($booking['user_id']);
    Flight::json(Flight::booking_service()->cancel($id));
});

Flight::route('DELETE /bookings/@id:[0-9]+', function ($id) {
    Flight::booking_service()->delete($id);
    Flight::json(['message' => 'Booking deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+/bookings', function ($id) {
    Access::require_self_or_admin($id);
    Flight::json(Flight::booking_service()->getByUser($id));
});