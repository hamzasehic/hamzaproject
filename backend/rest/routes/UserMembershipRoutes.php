<?php
Flight::route('GET /user-memberships', function () {
    Flight::json(Flight::user_membership_service()->getAll());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /user-memberships/@id:[0-9]+', function ($id) {
    $purchase = Flight::user_membership_service()->getById($id);
    Access::require_self_or_admin($purchase['user_id']);
    Flight::json($purchase);
});

Flight::route('POST /user-memberships', function () {
    $data = Flight::request()->data->getData();
    if (!Access::is_admin() && is_array($data)) {
        $data['user_id'] = Access::user()['id'];                 // a member can only buy for himself
    }
    Flight::json(Flight::user_membership_service()->add($data), 201);
});

Flight::route('PUT /user-memberships/@id:[0-9]+', function ($id) {
    Flight::json(Flight::user_membership_service()->update($id, Flight::request()->data->getData()));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /user-memberships/@id:[0-9]+', function ($id) {
    Flight::user_membership_service()->delete($id);
    Flight::json(['message' => 'User membership deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /users/@id:[0-9]+/memberships', function ($id) {
    Access::require_self_or_admin($id);
    Flight::json(Flight::user_membership_service()->getByUser($id));
});

Flight::route('GET /users/@id:[0-9]+/membership', function ($id) {
    Access::require_self_or_admin($id);
    Flight::json(Flight::user_membership_service()->getActiveByUser($id));
});