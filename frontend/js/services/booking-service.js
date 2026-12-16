const BookingService = {
    getAll: function (onSuccess, onError) { RestClient.get('bookings', onSuccess, onError); },
    getByUser: function (userId, onSuccess, onError) { RestClient.get('users/' + userId + '/bookings', onSuccess, onError); },
    create: function (data, onSuccess, onError) { RestClient.post('bookings', data, onSuccess, onError); },
    cancel: function (id, onSuccess, onError) { RestClient.post('bookings/' + id + '/cancel', null, onSuccess, onError); }
};