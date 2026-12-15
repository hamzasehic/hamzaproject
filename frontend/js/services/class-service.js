const ClassService = {
    getAll: function (onSuccess, onError) { RestClient.get('classes', onSuccess, onError); },
    create: function (gymClass, onSuccess, onError) { RestClient.post('classes', gymClass, onSuccess, onError); },
    update: function (id, gymClass, onSuccess, onError) { RestClient.put('classes/' + id, gymClass, onSuccess, onError); },
    remove: function (id, onSuccess, onError) { RestClient.delete('classes/' + id, onSuccess, onError); }
};