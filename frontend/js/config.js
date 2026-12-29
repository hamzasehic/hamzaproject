/* Frontend configuration. Locally the API runs on port 8001; on the server it is served under /api/ of the same domain. */
const IS_LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);

const Constants = {
    API_BASE_URL: IS_LOCAL ? 'http://localhost:8001/' : '/api/',
    ADMIN_ROLE: 'admin',
    MEMBER_ROLE: 'member',
    TOKEN_KEY: 'gymhub_token'
};