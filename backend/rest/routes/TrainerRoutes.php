<?php


Flight::route('GET /trainers', function () {
    Flight::json(Flight::trainer_service()->getAll());
});

Flight::route('GET /trainers/@id:[0-9]+', function ($id) {
    Flight::json(Flight::trainer_service()->getById($id));
});

Flight::route('POST /trainers', function () {
    Flight::json(Flight::trainer_service()->add(Flight::request()->data->getData()), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('PUT /trainers/@id:[0-9]+', function ($id) {
    Flight::json(Flight::trainer_service()->update($id, Flight::request()->data->getData()));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /trainers/@id:[0-9]+', function ($id) {
    Flight::trainer_service()->delete($id);
    Flight::json(['message' => 'Trainer deleted.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));