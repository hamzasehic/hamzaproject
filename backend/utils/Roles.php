<?php

class Roles
{
    const ADMIN = 'admin';
    const MEMBER = 'member';

    public static function all()
    {
        return [self::ADMIN, self::MEMBER];
    }
}