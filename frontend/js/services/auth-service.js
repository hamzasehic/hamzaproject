
const AuthService = {
    login: function (credentials, onSuccess, onError) {
        RestClient.post('auth/login', credentials, onSuccess, onError);
    },
    register: function (user, onSuccess, onError) {
        RestClient.post('auth/register', user, onSuccess, onError);
    },
    me: function (onSuccess, onError) {
        RestClient.get('auth/me', onSuccess, onError);
    },
    updateProfile: function (data, onSuccess, onError) {
        RestClient.put('auth/me', data, onSuccess, onError);
    }
};