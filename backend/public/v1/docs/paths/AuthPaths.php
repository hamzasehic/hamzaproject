<?php
use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(path: '/auth/register', tags: ['auth'], summary: 'Register a new member',
        description: 'The new account always gets the role member; a role sent by the client is ignored. The answer contains a token, so the user is logged in at once.',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/RegisterInput')),
        responses: [
            new OA\Response(response: 201, description: 'Account created', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or the email is already in use', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ])]
    public function register() {}

    #[OA\Post(path: '/auth/login', tags: ['auth'], summary: 'Log in and get a JWT token',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/LoginInput')),
        responses: [
            new OA\Response(response: 200, description: 'Logged in', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Email or password missing', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Wrong email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ])]
    public function login() {}

    #[OA\Get(path: '/auth/me', tags: ['auth'], summary: 'The logged-in user\'s own account',
        responses: [
            new OA\Response(response: 200, description: 'The user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ])]
    public function getMe() {}

    #[OA\Put(path: '/auth/me', tags: ['auth'], summary: 'Update your own name and password (email and role cannot be changed)',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/ProfileInput')),
        responses: [
            new OA\Response(response: 200, description: 'Updated profile and a renewed token', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ])]
    public function updateMe() {}
}