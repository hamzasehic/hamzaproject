<?php
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../utils/Logger.php';
require_once __DIR__ . '/../../utils/Roles.php';

use Firebase\JWT\JWT;

class AuthService
{
    private $user_service;
    private $user_dao;

    public function __construct($user_service = null, $user_dao = null)
    {
        $this->user_service = $user_service ?? new UserService();
        $this->user_dao = $user_dao ?? new UserDao();
    }

    public function register($data)
    {
        $this->require_object($data);
        Validator::required($data, ['full_name', 'email', 'password']);
        if (isset($data['password_confirm']) && $data['password_confirm'] !== $data['password']) {
            throw new ValidationException('Passwords do not match.');
        }

    
        $user = $this->user_service->add([
            'full_name' => $data['full_name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => Roles::MEMBER,
        ]);

        Logger::info("REGISTER user={$user['id']} email={$user['email']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    public function login($data)
    {
        $this->require_object($data);
        Validator::required($data, ['email', 'password']);
        $user = $this->user_dao->getByEmail(strtolower(trim($data['email'])));

        
        if (!$user || !password_verify((string) $data['password'], $user['password_hash'])) {
            Logger::error('LOGIN FAILED email=' . $data['email']);
            throw new UnauthorizedException('Invalid email or password.');
        }

        $user = $this->public_user($user);
        Logger::info("LOGIN user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    
    public function get_profile($user_id)
    {
        return $this->user_service->getById($user_id);
    }

   
    public function update_profile($user_id, $data)
    {
        $this->require_object($data);
        $current = $this->user_service->getById($user_id);
        if (!empty($data['password']) && ($data['password_confirm'] ?? null) !== $data['password']) {
            throw new ValidationException('Passwords do not match.');
        }

        $changes = [
            'full_name' => $data['full_name'] ?? $current['full_name'],
            'email' => $current['email'],
            'role' => $current['role'],
        ];
        if (!empty($data['password'])) {
            $changes['password'] = $data['password'];
        }
        $user = $this->user_service->update($user_id, $changes);
        return ['user' => $user, 'token' => $this->create_token($user)];
    }

    
    private function create_token($user)
    {
        if (Config::JWT_SECRET() === '') {
            Logger::error('JWT_SECRET is not configured.');
            throw new HttpException('Authentication is not configured on the server.', 500);
        }
        $payload = [
            'user' => [
                'id' => (int) $user['id'],
                'email' => $user['email'],
                'full_name' => $user['full_name'],
                'role' => $user['role'],
            ],
            'iat' => time(),                                    // issued at
            'exp' => time() + (int) Config::JWT_EXPIRATION(),   // expires; without it the token would be valid forever
        ];
        return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
    }

  
    private function public_user($user)
    {
        unset($user['password_hash']);
        return $user;
    }

    private function require_object($data)
    {
        if (!is_array($data)) {
            throw new ValidationException('Request body must be a JSON object.');
        }
    }
}