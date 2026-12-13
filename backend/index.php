<?php
date_default_timezone_set('Europe/Sarajevo');
if (PHP_SAPI === 'cli-server' && str_starts_with(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/public/')) {
    return false;
}
require __DIR__ . '/vendor/autoload.php';

if (!file_exists(__DIR__ . '/config/config.php')) {
    http_response_code(500);
    header('Content-Type: application/json');
    exit(json_encode(['error' => 'Missing backend/config/config.php (copy config.example.php).']));
}

require_once __DIR__ . '/utils/exceptions.php';
require_once __DIR__ . '/rest/services/TrainerService.php';
require_once __DIR__ . '/rest/services/MembershipService.php';
require_once __DIR__ . '/rest/services/ClassService.php';
require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/BookingService.php';
require_once __DIR__ . '/rest/services/UserMembershipService.php';
require_once __DIR__ . '/rest/services/ExerciseService.php';
require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';
require_once __DIR__ . '/utils/Roles.php';
require_once __DIR__ . '/utils/Access.php';
require_once __DIR__ . '/middleware/CorsMiddleware.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';

Flight::register('trainer_service', 'TrainerService');
Flight::register('membership_service', 'MembershipService');
Flight::register('class_service', 'ClassService');
Flight::register('user_service', 'UserService');
Flight::register('booking_service', 'BookingService');
Flight::register('user_membership_service', 'UserMembershipService');
Flight::register('exercise_service', 'ExerciseService');
Flight::register('auth_service', 'AuthService');


$cors = new CorsMiddleware();
Flight::before('start', function () use ($cors) {
    $cors->before();
});

$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});


$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);



Flight::route('GET /', function () {
    Flight::json(['app' => 'GymHub API', 'message' => 'The backend is running.']);
});

require_once __DIR__ . '/rest/routes/AuthRoutes.php';



Flight::group('', function () {
    require_once __DIR__ . '/rest/routes/TrainerRoutes.php';
    require_once __DIR__ . '/rest/routes/MembershipRoutes.php';
    require_once __DIR__ . '/rest/routes/ClassRoutes.php';
    require_once __DIR__ . '/rest/routes/UserRoutes.php';
    require_once __DIR__ . '/rest/routes/BookingRoutes.php';
    require_once __DIR__ . '/rest/routes/UserMembershipRoutes.php';
    require_once __DIR__ . '/rest/routes/ExerciseRoutes.php';
}, [new AuthMiddleware()]);

Flight::start();