<?php

class Config
{
    public static function DB_HOST()          { return self::get_env('DB_HOST', '127.0.0.1'); }
    public static function DB_PORT()          { return self::get_env('DB_PORT', 3306); }
    public static function DB_NAME()          { return self::get_env('DB_NAME', 'gymhub'); }
    public static function DB_USER()          { return self::get_env('DB_USER', 'root'); }
    public static function DB_PASSWORD()      { return self::get_env('DB_PASSWORD', ''); }
    public static function JWT_SECRET()       { return self::get_env('JWT_SECRET', ''); }
    public static function JWT_EXPIRATION() { return self::get_env('JWT_EXPIRATION', 86400); }
    public static function EXTERNAL_API_KEY() { return self::get_env('EXTERNAL_API_KEY', ''); }
    public static function CORS_ALLOWED_ORIGINS() { return self::get_env('CORS_ALLOWED_ORIGINS', 'http://localhost:8000,http://127.0.0.1:8000,http://localhost:5500,http://127.0.0.1:5500'); }

    public static function get_env($name, $default)
    {
        $value = getenv($name);
        return ($value !== false && trim($value) !== '') ? $value : $default;
    }
}