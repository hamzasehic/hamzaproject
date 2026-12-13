<?php
require_once __DIR__ . '/exceptions.php';
require_once __DIR__ . '/Roles.php';


class Access
{
    public static function user()
    {
        return Flight::get('user');
    }

    public static function is_admin()
    {
        return (self::user()['role'] ?? null) === Roles::ADMIN;
    }

   
    public static function require_self_or_admin($user_id)
    {
        if (!self::is_admin() && (int) self::user()['id'] !== (int) $user_id) {
            throw new ForbiddenException('You can only access your own data.');
        }
    }
}