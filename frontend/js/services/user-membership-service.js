const UserMembershipService = {
    getActive: function (userId, onSuccess, onError) { RestClient.get('users/' + userId + '/membership', onSuccess, onError); },
    buy: function (data, onSuccess, onError) { RestClient.post('user-memberships', data, onSuccess, onError); },
    getAll: function (onSuccess, onError) { RestClient.get('user-memberships', onSuccess, onError); },
};
